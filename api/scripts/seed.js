import { connectDB } from "../src/config/db.js";
import mongoose from "mongoose";
import { User, Product, Coupon, Content, Review, Order, Cart, Serial, Warranty, Payment, ReturnRequest, Counter } from "../src/models/index.js";
import { products, coupons, faqs, policies } from "./seedData.js";

const reset = process.argv.includes("--reset");

async function main() {
  await connectDB();
  if (reset) {
    await Promise.all([User, Product, Coupon, Content, Review, Order, Cart, Serial, Warranty, Payment, ReturnRequest, Counter].map((m) => m.deleteMany({})));
    console.log("[seed] cleared existing data");
  }

  const mk = async (name, email, pw, role) => {
    let u = await User.findOne({ email });
    if (!u) { u = new User({ name, email, role, emailVerified: true }); await u.setPassword(pw); await u.save(); console.log(`[seed] user ${email} (${role})`); }
    return u;
  };
  await mk("Store Admin", "admin@openstride.in", "Admin@12345", "super_admin");
  await mk("Operations Lead", "ops@openstride.in", "Ops@12345", "operations_admin");
  await mk("Catalogue Manager", "products@openstride.in", "Products@12345", "product_manager");
  await mk("Content Editor", "content@openstride.in", "Content@12345", "content_editor");
  await mk("Support Agent", "support@openstride.in", "Support@12345", "support_staff");
  const demo = await mk("Demo Customer", "demo@openstride.in", "Demo@12345", "customer");
  if (!demo.addresses.length) { demo.addresses.push({ label: "Home", name: "Demo Customer", phone: "9876543210", line1: "12 Lake View Road", line2: "Jubilee Hills", city: "Hyderabad", state: "Telangana", pin: "500033", isDefault: true }); await demo.save(); }

  for (const p of products) {
    const variants = p.variants.map((v) => ({ ...v, reserved: 0, available: v.stock }));
    await Product.findOneAndUpdate({ slug: p.slug }, { ...p, variants, status: "active" }, { upsert: true, new: true, setDefaultsOnInsert: true });
  }
  console.log(`[seed] ${products.length} products`);
  for (const c of coupons) await Coupon.findOneAndUpdate({ code: c.code }, c, { upsert: true });
  console.log(`[seed] ${coupons.length} coupons`);

  await Content.findOneAndUpdate({ slug: "announcement" }, { slug: "announcement", type: "announcement", title: "Free shipping above ₹999 · 12-month warranty · 14-day easy returns", status: "published" }, { upsert: true });
  await Content.findOneAndUpdate({ slug: "faqs" }, { slug: "faqs", type: "faq", title: "FAQs", data: faqs, status: "published" }, { upsert: true });
  for (const p of policies) await Content.findOneAndUpdate({ slug: p.slug }, { ...p, type: p.slug === "about" ? "page" : "policy", status: "published" }, { upsert: true });

  // A few published reviews so product pages look alive.
  const run = await Product.findOne({ slug: "openstride-run" });
  const ride = await Product.findOne({ slug: "openstride-ride" });
  if (!(await Review.countDocuments())) {
    const rows = [
      [run, 5, "Hear everything, miss nothing", "Using these on dawn runs along the main road. I can hear scooters and horns clearly and still enjoy my playlist. Fit is rock solid.", "running", "perfect", "Aarav S."],
      [run, 4, "Great for the gym too", "Sweat is no issue. Bass is lighter than my earbuds but voices and podcasts sound great. Battery lasts the whole week of workouts.", "gym", "perfect", "Ishaan K."],
      [run, 5, "Comfortable for long runs", "No ear fatigue after 2 hour runs. The Compact size fit me perfectly.", "running", "snug", "Meera T."],
      [ride, 5, "Works under my helmet", "Slim arms fit under the strap with zero pressure. Wind noise on calls is handled well.", "cycling", "perfect", "Kavya R."],
      [ride, 4, "Awareness while commuting", "Love hearing buses and bells. Would like a little more volume at highway speeds.", "cycling", "loose", "Rohan P."],
    ];
    for (const [p, rating, title, comment, activity, fit, name] of rows) await Review.create({ productId: p._id, rating, title, comment, activity, fit, name, verifiedPurchase: true, status: "published" });
    for (const p of [run, ride]) {
      const rs = await Review.find({ productId: p._id, status: "published" });
      p.ratingCount = rs.length; p.ratingAvg = Math.round((rs.reduce((a, r) => a + r.rating, 0) / rs.length) * 10) / 10; await p.save();
    }
    console.log("[seed] reviews");
  }
  console.log("\nSeed complete.\nAdmin: admin@openstride.in / Admin@12345\nCustomer: demo@openstride.in / Demo@12345");
  await mongoose.disconnect();
}
main().catch((e) => { console.error(e); process.exit(1); });
