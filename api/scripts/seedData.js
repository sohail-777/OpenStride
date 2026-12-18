// Demo catalogue. Hardware specifications are PLANNING TARGETS taken from the PRD and must be
// replaced with manufacturer-verified values before launch (see README).
const colours = [
  { colour: "Midnight Black", colourHex: "#111827", key: "BLK" },
  { colour: "Signal Blue", colourHex: "#1F6FEB", key: "BLU" },
  { colour: "Sunrise Orange", colourHex: "#FF6B2C", key: "ORG" },
];
const sizes = [{ size: "Regular", key: "R" }, { size: "Compact", key: "C" }];

const hv = (prefix, stock) => colours.flatMap((c) => sizes.map((s) => ({ sku: `${prefix}-${c.key}-${s.key}`, colour: c.colour, colourHex: c.colourHex, size: s.size, stock, lowStockThreshold: 8 })));

const spec = (battery, weight) => [
  { group: "Audio", items: [{ label: "Technology", value: "Bone-conduction transducers, open ear canal" }, { label: "Frequency response", value: "20 Hz – 20 kHz", note: "Target" }, { label: "Sound leakage", value: "Low at normal volumes", note: "Louder in very quiet rooms at high volume" }] },
  { group: "Battery & charging", items: [{ label: "Playback time", value: battery, note: "Target, measured at 50% volume" }, { label: "Charging", value: "Magnetic USB-C cable; 10 min ≈ 1.5 h playback", note: "Target" }, { label: "Standby", value: "Up to 10 days" }] },
  { group: "Protection", items: [{ label: "Water & dust resistance", value: "IP67-class (target)", note: "Sweat, rain and dust. Not for swimming." }] },
  { group: "Connectivity", items: [{ label: "Bluetooth", value: "5.3 with multipoint" }, { label: "Range", value: "Up to 10 m" }, { label: "Microphone", value: "Dual noise-reducing mics" }] },
  { group: "Design", items: [{ label: "Weight", value: weight }, { label: "Frame", value: "Flexible memory-alloy band, soft-touch silicone" }, { label: "Controls", value: "Multi-function and volume buttons" }] },
];

export const products = [
  {
    name: "OpenStride Run", slug: "openstride-run", sku: "OS-RUN", category: "headphones", activities: ["running", "gym", "commute"], featured: true,
    tagline: "Open-ear sound that keeps you aware on every run.", shortDescription: "Sweatproof bone-conduction headphones with a secure wrap-around fit, 9-hour battery and clear calls outdoors.",
    description: "OpenStride Run sends sound through your cheekbones so your ears stay open to traffic, voices and the world around you.\n\nA flexible memory-alloy band keeps the transducers in place at any pace, and the IP67-class build shrugs off sweat and rain. Dual noise-reducing microphones keep calls clear on windy roads.",
    price: 799900, mrp: 999900, art: "headphones", warrantyMonths: 12, claimsApproved: true, certifications: ["BIS (pending)", "WPC approval (pending)"],
    highlights: ["Open-ear for road awareness", "IP67-class sweat & rain protection", "Up to 9 hours playback", "Bluetooth 5.3 multipoint", "Regular & Compact sizes"],
    variants: hv("OS-RUN", 40), specs: spec("Up to 9 hours", "≈ 30 g"),
    inTheBox: ["Headphones", "Magnetic USB-C charging cable", "Carry pouch", "Quick-start guide", "Warranty card"],
    fitNotes: ["Choose Compact if your head circumference is under 55 cm.", "Slim arms sit under most helmet straps.", "Wear glasses in front of the headphone arms for best fit."],
    tags: ["bone conduction", "running", "sweatproof", "open ear"], seoTitle: "OpenStride Run: Open-ear bone-conduction headphones for runners",
  },
  {
    name: "OpenStride Ride", slug: "openstride-ride", sku: "OS-RIDE", category: "headphones", activities: ["cycling", "commute"], featured: true,
    tagline: "Helmet-friendly open-ear audio for riders.", shortDescription: "Low-profile arms that sit under helmet straps, wind-reduced microphones and 10-hour battery for long rides.",
    description: "Built for road and commute riding. The slimmer arms leave room for helmet straps and the open-ear design lets you hear bells, engines and shouted warnings.\n\nWind-reduction microphone tuning keeps calls understandable at speed.",
    price: 849900, mrp: 1049900, art: "headphones-ride", warrantyMonths: 12, claimsApproved: true, certifications: ["BIS (pending)", "WPC approval (pending)"],
    highlights: ["Helmet-friendly slim arms", "Wind-reduced calling", "Up to 10 hours playback", "IP67-class protection", "Reflective accent details"],
    variants: hv("OS-RIDE", 30), specs: spec("Up to 10 hours", "≈ 31 g"),
    inTheBox: ["Headphones", "Magnetic USB-C charging cable", "Carry pouch", "Reflective clip", "Quick-start guide", "Warranty card"],
    fitNotes: ["Fits under most standard bicycle helmets.", "Check strap placement before your first ride."],
    tags: ["cycling", "helmet", "bone conduction"], seoTitle: "OpenStride Ride: Helmet-friendly open-ear headphones for cyclists",
  },
  {
    name: "OpenStride Lite", slug: "openstride-lite", sku: "OS-LITE", category: "headphones", activities: ["gym", "commute", "running"], featured: false,
    tagline: "Your first open-ear headphones.", shortDescription: "Light, comfortable and sweat resistant. The easiest way to try bone conduction.",
    description: "OpenStride Lite brings the open-ear experience at an accessible price. Perfect for gym sessions, walks and commuting.",
    price: 599900, mrp: 749900, art: "headphones", warrantyMonths: 12, claimsApproved: true, certifications: ["BIS (pending)"],
    highlights: ["Lightweight comfort", "IP55-class sweat protection (target)", "Up to 7 hours playback", "Bluetooth 5.3"],
    variants: colours.slice(0, 2).map((c) => ({ sku: `OS-LITE-${c.key}`, colour: c.colour, colourHex: c.colourHex, size: "Regular", stock: 50, lowStockThreshold: 8 })), specs: spec("Up to 7 hours", "≈ 29 g"),
    inTheBox: ["Headphones", "Magnetic USB-C charging cable", "Quick-start guide", "Warranty card"], fitNotes: ["One size (Regular)."], tags: ["value", "gym"],
  },
  {
    name: "Carry Case", slug: "carry-case", sku: "OS-CASE", category: "accessories", activities: ["running", "cycling", "gym", "commute"], art: "case",
    tagline: "Hard-shell protection for your headphones.", shortDescription: "Compact zip case with a mesh pocket for the charging cable.",
    description: "A slim hard-shell case that protects your headphones in a bag or jacket pocket.", price: 69900, mrp: 89900, warrantyMonths: 0,
    highlights: ["Hard-shell protection", "Cable pocket", "Pocket sized"], variants: [{ sku: "OS-CASE-BLK", colour: "Black", colourHex: "#111827", stock: 120, lowStockThreshold: 15 }],
    compatibility: ["OpenStride Run", "OpenStride Ride", "OpenStride Lite"], inTheBox: ["1 carry case"], tags: ["case"],
  },
  {
    name: "Magnetic Charging Cable", slug: "magnetic-charging-cable", sku: "OS-CABLE", category: "accessories", activities: ["running", "cycling", "gym", "commute"], art: "cable",
    tagline: "Spare USB-C magnetic cable.", shortDescription: "1 m braided cable with a secure magnetic connector.",
    description: "Replacement or second charging cable for travel and the office.", price: 49900, mrp: 59900, warrantyMonths: 0,
    highlights: ["Braided 1 m cable", "Secure magnetic connection"], variants: [{ sku: "OS-CABLE-BLK", colour: "Black", colourHex: "#111827", stock: 150, lowStockThreshold: 20 }],
    compatibility: ["OpenStride Run", "OpenStride Ride", "OpenStride Lite"], inTheBox: ["1 cable"], tags: ["cable", "spare"],
  },
  {
    name: "Reflective Armband", slug: "reflective-armband", sku: "OS-ARM", category: "accessories", activities: ["running", "cycling"], art: "armband",
    tagline: "Be seen as well as heard.", shortDescription: "Adjustable high-visibility armband with a phone pocket.",
    description: "Reflective armband for night runs and rides, with a pocket that fits most phones.", price: 59900, mrp: 79900, warrantyMonths: 0,
    highlights: ["360° reflective strip", "Phone pocket", "Adjustable strap"], variants: [{ sku: "OS-ARM-ORG", colour: "Hi-vis Orange", colourHex: "#FF6B2C", stock: 90, lowStockThreshold: 15 }], inTheBox: ["1 armband"], tags: ["safety", "reflective"],
  },
  {
    name: "Replacement Earplugs (3 pairs)", slug: "replacement-earplugs", sku: "OS-PLUG", category: "spares", activities: ["commute", "gym"], art: "earplugs",
    tagline: "For noisy places.", shortDescription: "Soft foam plugs that reduce outside noise when you need more focus.",
    description: "Optional foam earplugs. Use them only where it is safe to reduce ambient sound, such as in a gym or on a flight.", price: 29900, mrp: 39900, warrantyMonths: 0,
    highlights: ["Soft foam", "3 pairs"], variants: [{ sku: "OS-PLUG-STD", colour: "White", colourHex: "#E5E7EB", stock: 200, lowStockThreshold: 25 }], inTheBox: ["3 pairs of earplugs"], tags: ["spare"],
  },
  {
    name: "Runner Kit", slug: "runner-kit", sku: "OS-KIT-RUN", category: "bundles", activities: ["running"], featured: true, art: "kit-run",
    tagline: "Everything for the open road.", shortDescription: "OpenStride Run + Carry Case + Reflective Armband. Save ₹1,400.",
    description: "The complete running set: headphones, a protective case and a high-visibility armband.", price: 899900, mrp: 1129700, warrantyMonths: 12, claimsApproved: true,
    highlights: ["Headphones + case + armband", "Best value for runners"], variants: [{ sku: "OS-KIT-RUN-BLK", colour: "Midnight Black", colourHex: "#111827", size: "Regular", stock: 25, lowStockThreshold: 5 }, { sku: "OS-KIT-RUN-BLU", colour: "Signal Blue", colourHex: "#1F6FEB", size: "Regular", stock: 25, lowStockThreshold: 5 }, { sku: "OS-KIT-RUN-BLK-C", colour: "Midnight Black", colourHex: "#111827", size: "Compact", stock: 15, lowStockThreshold: 5 }],
    inTheBox: ["OpenStride Run headphones", "Carry Case", "Reflective Armband", "Charging cable", "Warranty card"], bundleItems: [{ productSlug: "openstride-run" }, { productSlug: "carry-case" }, { productSlug: "reflective-armband" }], tags: ["bundle", "running"],
  },
  {
    name: "Cyclist Kit", slug: "cyclist-kit", sku: "OS-KIT-RIDE", category: "bundles", activities: ["cycling", "commute"], featured: true, art: "kit-ride",
    tagline: "Hear the road. Be seen on it.", shortDescription: "OpenStride Ride + Carry Case + Reflective Armband. Save ₹1,400.",
    description: "Everything you need for safer rides and commutes.", price: 949900, mrp: 1179700, warrantyMonths: 12, claimsApproved: true,
    highlights: ["Headphones + case + armband", "Helmet-friendly"], variants: [{ sku: "OS-KIT-RIDE-BLK", colour: "Midnight Black", colourHex: "#111827", size: "Regular", stock: 25, lowStockThreshold: 5 }, { sku: "OS-KIT-RIDE-ORG", colour: "Sunrise Orange", colourHex: "#FF6B2C", size: "Regular", stock: 20, lowStockThreshold: 5 }],
    inTheBox: ["OpenStride Ride headphones", "Carry Case", "Reflective Armband", "Charging cable", "Warranty card"], bundleItems: [{ productSlug: "openstride-ride" }, { productSlug: "carry-case" }, { productSlug: "reflective-armband" }], tags: ["bundle", "cycling"],
  },
];

export const coupons = [
  { code: "WELCOME10", description: "10% off your first order (up to ₹800)", type: "percent", value: 10, maxDiscount: 80000, minOrder: 50000, active: true },
  { code: "RUNNER500", description: "₹500 off Runner and Cyclist Kits", type: "fixed", value: 50000, categories: ["bundles"], minOrder: 500000, active: true },
  { code: "FLAT200", description: "₹200 off accessories above ₹799", type: "fixed", value: 20000, categories: ["accessories", "spares"], minOrder: 79900, active: true },
];

export const faqs = [
  { q: "What is bone conduction?", a: "Bone-conduction headphones send sound as tiny vibrations through your cheekbones to your inner ear. Your ear canal stays open, so you can still hear traffic, people and your surroundings." },
  { q: "Will I be able to hear my music outdoors?", a: "Yes, in most outdoor conditions. In very loud environments such as heavy traffic or strong wind you may need to raise the volume. Optional earplugs are included as a spare for noisy indoor places." },
  { q: "Do they work with a helmet?", a: "The slim temple arms are designed to sit under helmet straps. OpenStride Ride is tuned for cyclists. Always check the fit before riding and follow local rules about headphone use." },
  { q: "Are they sweatproof and rainproof?", a: "Our target protection is IP67-class for sweat, rain and dust. They are not intended for swimming. Rinse with fresh water and dry after very sweaty sessions." },
  { q: "How is sound quality compared with earbuds?", a: "Bone conduction trades some deep bass for awareness and comfort. Voices, podcasts and most music sound clear. If deep bass matters most, in-ear headphones may suit you better." },
  { q: "Is there sound leakage?", a: "A little at high volumes. At normal listening levels people next to you will hear very little." },
  { q: "What size should I choose?", a: "Use our Fit Finder. As a guide, choose Compact for a head circumference under 55 cm." },
  { q: "What is the warranty?", a: "12 months from the delivery date against manufacturing defects. Register your serial number from My Devices for faster claims." },
  { q: "Can I return them if they do not fit?", a: "Yes. You can request a return within 14 days of delivery for unused or lightly used items in original packaging." },
  { q: "Do you offer cash on delivery?", a: "Yes, for orders up to ₹15,000 on serviceable PIN codes, with a small COD fee." },
];

const lorem = (t) => t;
export const policies = [
  { slug: "privacy-policy", title: "Privacy Policy", body: lorem("We collect only the information needed to process orders, provide support and improve our service: your name, contact details, delivery address and order history.\n\nWe never store card details. Payments are processed by our PCI-compliant payment partner.\n\nWe use cookies to keep you signed in, remember your cart and understand how the site is used. Analytics and marketing cookies are only used with your consent.\n\nYou can access, correct or delete your personal data, and withdraw marketing consent at any time by contacting privacy@openstride.in.\n\nThis is a template and must be reviewed by legal counsel before launch.") },
  { slug: "terms-and-conditions", title: "Terms & Conditions", body: lorem("By using this website you agree to these terms. Prices are in Indian rupees and include GST unless stated otherwise.\n\nProduct images are illustrative. We reserve the right to cancel orders in case of pricing errors or stock unavailability, with a full refund.\n\nHeadphones are consumer audio devices. They do not replace awareness of your surroundings. Always follow local traffic laws and use them responsibly while running or cycling.\n\nThis is a template and must be reviewed by legal counsel before launch.") },
  { slug: "shipping-policy", title: "Shipping Policy", body: lorem("We ship across serviceable PIN codes in India through trusted courier partners.\n\nOrders are dispatched within 48 hours. Metro cities typically receive deliveries in 2–4 working days and other locations in 4–7 working days.\n\nShipping is free on orders above ₹999; otherwise a flat fee of ₹79 applies. Cash on delivery carries a ₹49 handling fee.\n\nYou will receive tracking details by email once your order ships.") },
  { slug: "returns-refund-warranty", title: "Returns, Refund & Warranty Policy", body: lorem("Change of mind: return unused or lightly used items in original packaging within 14 days of delivery. Refunds are issued to the original payment method after inspection.\n\nWrong or damaged items: report within 48 hours of delivery with photos for a replacement or refund.\n\nWarranty: 12 months from delivery against manufacturing defects. Physical damage, liquid damage beyond the stated protection rating and unauthorised repairs are not covered.\n\nRaise any request from Support > Returns / Warranty in your account. We will email you a pickup label once approved.") },
  { slug: "grievance-officer", title: "Grievance Officer", body: lorem("In accordance with the Consumer Protection (E-Commerce) Rules, our grievance officer is:\n\nName: [To be appointed]\nEmail: grievance@openstride.in\nAddress: [Registered address]\n\nWe acknowledge complaints within 48 hours and resolve them within one month.") },
  { slug: "about", title: "About OpenStride", body: lorem("OpenStride was started by runners and cyclists who were tired of choosing between music and safety.\n\nOur open-ear headphones keep your ears free so you can enjoy your playlist and still hear the world. We design for sweat, weather and real-life training, and back every product with local support and a clear warranty.\n\nOur mission: make it normal to listen without tuning out.") },
];
