export type Variant = { sku: string; colour?: string; colourHex?: string; size?: string; stock: number; reserved: number; available: number; lowStockThreshold: number; priceDelta: number };
export type SpecGroup = { group: string; items: { label: string; value: string; note?: string }[] };
export type Product = {
  _id: string; name: string; slug: string; sku: string; category: "headphones" | "accessories" | "bundles" | "spares"; activities: string[];
  tagline?: string; shortDescription?: string; description?: string; price: number; mrp?: number; variants: Variant[]; images: string[]; art: string;
  highlights: string[]; specs: SpecGroup[]; inTheBox: string[]; fitNotes: string[]; compatibility: string[]; warrantyMonths: number; certifications: string[];
  bundleItems?: { productSlug: string; qty: number }[]; tags: string[]; status: "draft" | "active" | "archived"; featured: boolean; ratingAvg: number; ratingCount: number;
  claimsApproved: boolean; seoTitle?: string; seoDescription?: string; totalStock?: number; createdAt?: string;
};
export type Address = { _id?: string; label?: string; name: string; phone: string; line1: string; line2?: string; city: string; state: string; pin: string; isDefault?: boolean };
export type User = { _id: string; name: string; email: string; phone?: string; role: string; addresses: Address[]; marketingConsent?: boolean; emailVerified?: boolean };
export type CartLine = { itemId: string; productId: string; slug: string; name: string; sku: string; category: string; art: string; colour?: string; colourHex?: string; size?: string; variantLabel: string; unitPrice: number; mrp: number | null; qty: number; available: number; warrantyMonths: number };
export type Totals = { subtotal: number; discount: number; shipping: number; codFee: number; total: number; taxIncluded: number };
export type CartView = { lines: CartLine[]; issues: { sku: string; message: string }[]; coupon: { code: string; description?: string } | null; couponError: string | null; totals: Totals; count: number };
export type OrderItem = { productId: string; sku: string; name: string; variantLabel?: string; category?: string; art?: string; colourHex?: string; qty: number; unitPrice: number; serialNos: string[]; warrantyMonths?: number };
export type TimelineEntry = { status: string; at: string; by?: string; note?: string };
export type Order = {
  _id: string; orderNumber: string; email: string; items: OrderItem[]; shippingAddress: Address; amounts: Totals; coupon?: { code: string; value: number }; paymentMethod: "online" | "cod";
  paymentStatus: string; status: string; timeline: TimelineEntry[]; shipment?: { courier?: string; awb?: string; trackingUrl?: string; eta?: string }; createdAt: string; deliveredAt?: string;
};
export type Review = { _id: string; name: string; rating: number; title?: string; comment: string; activity: string; fit?: string; verifiedPurchase: boolean; createdAt: string };
export type Warranty = { _id: string; serialNo: string; productName: string; startDate: string; endDate: string; status: string; registered: boolean; claims: { rmaNumber: string }[] };
export type Rma = { _id: string; rmaNumber: string; type: string; status: string; resolution: string; items: { sku: string; name: string; qty: number; serialNo?: string }[]; reason: string; adminNote?: string; createdAt: string; timeline: TimelineEntry[]; orderId?: { orderNumber: string } | string };
export type Meta = { page: number; limit: number; total: number; pages: number };
