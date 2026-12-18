# OpenStride: Open-ear bone-conduction headphones store

Full-stack D2C e-commerce platform built from the PRD for *open-ear bone-conduction headphones for runners and cyclists*.

| Layer | Tech |
|---|---|
| Frontend | **Next.js 14** (App Router, TypeScript), Tailwind CSS, **Framer Motion**, TanStack Query, Zustand, React Hook Form + Zod |
| Backend | **Node.js + Express.js** REST API (`/api/v1`), JWT auth (httpOnly cookies, refresh rotation), RBAC, Zod validation |
| Database | **MongoDB** with Mongoose |
| DevOps | Git/GitHub, GitHub Actions CI, Docker Compose |

## Quick start

```bash
# 1. MongoDB (or: docker compose up mongo)
# 2. API
cd api && cp .env.example .env && npm install
npm run seed -- --reset       # demo catalogue, coupons, CMS content, users
npm run dev                   # http://localhost:4000

# 3. Web (new terminal)
cd web && cp .env.example .env.local && npm install
npm run dev                   # http://localhost:3000
```

From the project root, you can also run `npm run seed -- --reset`; the root script forwards it to the API package.

Or everything at once: `docker compose up --build` then `docker compose exec api node scripts/seed.js --reset`.

### Demo accounts (created by the seed script)
| Role | Email | Password |
|---|---|---|
| Super admin | admin@openstride.in | Admin@12345 |
| Operations admin | ops@openstride.in | Ops@12345 |
| Product manager | products@openstride.in | Products@12345 |
| Content editor | content@openstride.in | Content@12345 |
| Support staff | support@openstride.in | Support@12345 |
| Customer | demo@openstride.in | Demo@12345 |

Admin console: `/admin` (sign in with a staff account). **Change all passwords and JWT secrets before any real deployment.**

## What is included (PRD coverage)

**Storefront**: animated homepage, shop with filters/sort/search/pagination, product pages (variants, specs, fit & safety, warranty, reviews, PIN-code delivery check, JSON-LD), Fit Finder, model comparison, "Why open-ear" and Learn (guides + FAQs from CMS), policies, contact, support hub, cart drawer + page with coupons and free-shipping progress, guest and account checkout (Indian address + PIN validation, serviceability, online/COD), order confirmation, guest order tracking, SEO (metadata, sitemap, robots).

**Customer account**: register/login/logout, forgot/reset password, orders, addresses, profile, **My Devices** (serial numbers + warranty status), warranty registration, returns / warranty claims (RMA).

**Admin console** (permission-gated by role): dashboard (revenue, orders, AOV, repeat rate, trends, top products, low stock, alerts, CSV export), orders (status state machine, serials, shipment, refunds), products (variants, specs JSON, claim-approval gate), inventory (atomic adjustments with audit), coupons, customers, returns/RMA workflow, warranties & serial registry, review moderation, CMS (announcement, FAQs, policies), inbox + subscribers, staff & audit log.

**Backend design**: server-side pricing (prices never trusted from the client), atomic stock reservation/commit/release, idempotent order creation, Razorpay order creation + HMAC signature + signed webhook, payment reconciliation job for stale orders, Shiprocket adapter, SMTP mailer (logs to console without SMTP), rate limiting, helmet, NoSQL-injection sanitising, account lockout, audit logging.

## Testing
```bash
cd api && npm test                       # unit tests + HTTP validation tests (no DB needed)
node scripts/seed.js --reset && npm start &
node scripts/e2e.mjs                     # 72-check end-to-end API test (needs MongoDB)
cd ../web && npx tsc --noEmit && npm run build
```

## Going live checklist
1. **Payments**: set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`; add webhook `POST /api/v1/webhooks/razorpay` (events `payment.captured`, `payment.failed`). Without keys the app uses a **simulated gateway** (test mode dialog).
2. **Shipping**: `api/src/integrations/shiprocket.js` is a deterministic mock; implement the same three functions against the Shiprocket API.
3. **Email**: set `SMTP_*`.
4. **Content**: hardware specs in `api/scripts/seedData.js` are **planning targets** from the PRD. Replace with manufacturer-verified values, then approve claims in the admin. Policies are templates for legal review. Testimonials on the homepage are samples.
5. **Images**: product visuals are vector illustrations (`ProductArt`). Add photography via the product `images` field and render it in `ProductCard`/`ProductClient`.
6. Compliance (BIS, WPC, e-waste/EPR), GST invoicing and grievance officer details must be completed by the business.
7. Set `NODE_ENV=production`, strong secrets, HTTPS, restrict `CLIENT_URL`, enable MongoDB backups.

## Project structure
```
api/   src/{config,models,middlewares,routes,services,integrations,utils}  scripts/{seed,e2e}  tests/
web/   src/{app,components,lib,store}   (App Router pages for store, account and admin)
```
Vendor portal (Phase 2 in the PRD) is intentionally not part of this MVP.
