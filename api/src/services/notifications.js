import { sendMail } from "../integrations/mailer.js";
import { env } from "../config/env.js";

const inr = (p) => "₹" + (p / 100).toLocaleString("en-IN");
const link = (path) => `${env.clientUrl}${path}`;
const lines = (order) => order.items.map((i) => `<tr><td>${i.name}${i.variantLabel ? ` (${i.variantLabel})` : ""} × ${i.qty}</td><td align="right">${inr(i.unitPrice * i.qty)}</td></tr>`).join("");

export const notify = {
  welcome: (user) => sendMail({ to: user.email, subject: "Welcome to OpenStride", title: `Welcome, ${user.name.split(" ")[0]}!`, html: `<p>Your account is ready. Find your fit, explore the range and stay aware out there.</p><p><a href="${link("/shop")}">Start shopping</a></p>` }),
  passwordReset: (user, token) => sendMail({ to: user.email, subject: "Reset your OpenStride password", title: "Reset your password", html: `<p>Use the link below within 30 minutes.</p><p><a href="${link(`/reset-password?token=${token}`)}">Reset password</a></p><p>If you did not ask for this, ignore this email.</p>` }),
  orderConfirmation: (order) => sendMail({ to: order.email, subject: `Order ${order.orderNumber} confirmed`, title: "Thanks for your order!", html: `<p>Order <b>${order.orderNumber}</b> is confirmed.</p><table width="100%">${lines(order)}<tr><td><b>Total</b></td><td align="right"><b>${inr(order.amounts.total)}</b></td></tr></table><p><a href="${link(`/order/${order.orderNumber}`)}">View order</a></p>` }),
  shipped: (order) => sendMail({ to: order.email, subject: `Order ${order.orderNumber} has shipped`, title: "On its way", html: `<p>Courier: ${order.shipment?.courier || "-"}<br/>AWB: ${order.shipment?.awb || "-"}</p><p><a href="${link(`/track?order=${order.orderNumber}`)}">Track your order</a></p>` }),
  delivered: (order) => sendMail({ to: order.email, subject: `Order ${order.orderNumber} delivered`, title: "Delivered", html: `<p>Your order has arrived. Pair your headphones with our <a href="${link("/learn")}">quick guide</a> and register your warranty from <a href="${link("/account/devices")}">My Devices</a>.</p>` }),
  refund: (order, amount) => sendMail({ to: order.email, subject: `Refund for ${order.orderNumber}`, title: "Refund initiated", html: `<p>We have initiated a refund of <b>${inr(amount)}</b> to your original payment method. It can take 5–7 working days to reflect.</p>` }),
  rmaStatus: (rma) => sendMail({ to: rma.email, subject: `Return request ${rma.rmaNumber}: ${rma.status.replace(/_/g, " ")}`, title: "Return request update", html: `<p>Status: <b>${rma.status.replace(/_/g, " ")}</b></p>${rma.adminNote ? `<p>${rma.adminNote}</p>` : ""}<p><a href="${link("/account/returns")}">View request</a></p>` }),
  contactAck: (c) => sendMail({ to: c.email, subject: "We received your message", title: "Thanks for contacting us", html: `<p>Hi ${c.name}, our team will reply within 24 hours.</p>` }),
  newsletter: (email) => sendMail({ to: email, subject: "You're subscribed", title: "Subscription confirmed", html: `<p>Thanks for subscribing. You can unsubscribe at any time from any email.</p>` }),
  lowStock: (items) => sendMail({ to: process.env.OPS_EMAIL || "ops@openstride.in", subject: "Low stock alert", title: "Low stock", html: `<ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>` }),
};
