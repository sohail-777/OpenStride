import nodemailer from "nodemailer";
import { env } from "../config/env.js";

let transport = null;
if (env.smtp.host) {
  transport = nodemailer.createTransport({ host: env.smtp.host, port: env.smtp.port, secure: env.smtp.port === 465, auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined });
}

const wrap = (title, body) => `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#1B2433"><h2 style="color:#0B1F3A">${title}</h2>${body}<hr style="border:none;border-top:1px solid #E6EEFB;margin:24px 0"/><p style="font-size:12px;color:#7C8798">OpenStride · Hear the music. Hear the road.</p></div>`;

export async function sendMail({ to, subject, title, html }) {
  const body = wrap(title || subject, html);
  if (!transport) {
    console.log(`[mail:console] to=${to} subject="${subject}"`);
    return { simulated: true };
  }
  try {
    return await transport.sendMail({ from: env.smtp.from, to, subject, html: body });
  } catch (e) {
    console.error("[mail] failed", e.message); // email failures must never break checkout
    return { error: e.message };
  }
}
