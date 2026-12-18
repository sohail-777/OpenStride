import { Order, Product, ReturnRequest, Review, Contact, User } from "../models/index.js";

const REVENUE_STATUSES = ["paid", "processing", "packed", "shipped", "out_for_delivery", "delivered", "cod_pending"];

export async function dashboard(days = 30) {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const prevSince = new Date(since.getTime() - days * 24 * 60 * 60 * 1000);
  const match = { status: { $in: REVENUE_STATUSES }, createdAt: { $gte: since } };

  const [cur] = await Order.aggregate([{ $match: match }, { $group: { _id: null, revenue: { $sum: "$amounts.total" }, orders: { $sum: 1 } } }]);
  const [prev] = await Order.aggregate([{ $match: { status: { $in: REVENUE_STATUSES }, createdAt: { $gte: prevSince, $lt: since } } }, { $group: { _id: null, revenue: { $sum: "$amounts.total" }, orders: { $sum: 1 } } }]);
  const daily = await Order.aggregate([{ $match: match }, { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, revenue: { $sum: "$amounts.total" }, orders: { $sum: 1 } } }, { $sort: { _id: 1 } }]);
  const top = await Order.aggregate([{ $match: match }, { $unwind: "$items" }, { $group: { _id: "$items.name", units: { $sum: "$items.qty" }, revenue: { $sum: { $multiply: ["$items.unitPrice", "$items.qty"] } } } }, { $sort: { units: -1 } }, { $limit: 5 }]);
  const byStatus = await Order.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]);
  const repeat = await Order.aggregate([{ $match: { userId: { $exists: true } } }, { $group: { _id: "$userId", n: { $sum: 1 } } }, { $group: { _id: null, customers: { $sum: 1 }, repeat: { $sum: { $cond: [{ $gt: ["$n", 1] }, 1, 0] } } } }]);

  const products = await Product.find({ status: "active" }).select("name variants");
  const lowStock = [];
  for (const p of products) for (const v of p.variants) if (v.available <= v.lowStockThreshold) lowStock.push({ product: p.name, sku: v.sku, variant: [v.colour, v.size].filter(Boolean).join(" · "), available: v.available });

  const [pendingOrders, openReturns, pendingReviews, openContacts, customers] = await Promise.all([
    Order.countDocuments({ status: { $in: ["paid", "cod_pending", "processing"] } }),
    ReturnRequest.countDocuments({ status: { $in: ["requested", "approved", "pickup_scheduled", "received"] } }),
    Review.countDocuments({ status: "pending" }),
    Contact.countDocuments({ status: "open" }),
    User.countDocuments({ role: "customer" }),
  ]);
  const pct = (a, b) => (b ? Math.round(((a - b) / b) * 100) : null);
  const revenue = cur?.revenue || 0; const orders = cur?.orders || 0;
  return {
    days, revenue, orders, aov: orders ? Math.round(revenue / orders) : 0,
    revenueChange: pct(revenue, prev?.revenue || 0), ordersChange: pct(orders, prev?.orders || 0),
    repeatRate: repeat[0]?.customers ? Math.round((repeat[0].repeat / repeat[0].customers) * 100) : 0,
    daily: daily.map((d) => ({ date: d._id, revenue: d.revenue, orders: d.orders })),
    topProducts: top.map((t) => ({ name: t._id, units: t.units, revenue: t.revenue })),
    byStatus: Object.fromEntries(byStatus.map((s) => [s._id, s.count])),
    lowStock, pendingOrders, openReturns, pendingReviews, openContacts, customers,
  };
}

export async function recomputeRating(productId) {
  const [r] = await Review.aggregate([{ $match: { productId, status: "published" } }, { $group: { _id: null, avg: { $avg: "$rating" }, n: { $sum: 1 } } }]);
  await Product.updateOne({ _id: productId }, { ratingAvg: r ? Math.round(r.avg * 10) / 10 : 0, ratingCount: r?.n || 0 });
}
