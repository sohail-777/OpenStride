import { Router } from "express";
import { z } from "zod";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ok } from "../utils/respond.js";
import { validate } from "../middlewares/validate.js";
import { pin } from "../utils/validators.js";
import { findOrCreateCart, hydrateCart } from "../services/cartService.js";
import { checkServiceability } from "../integrations/shiprocket.js";

const r = Router();

r.get("/shipping/serviceability", validate(z.object({ pin }), "query"), asyncHandler(async (req, res) => ok(res, await checkServiceability(req.query.pin))));

// Server priced totals for the checkout summary (online vs COD differ by the COD fee).
r.post("/checkout/quote", validate(z.object({ paymentMethod: z.enum(["online", "cod"]).default("online") })), asyncHandler(async (req, res) => {
  const cart = await findOrCreateCart(req);
  ok(res, await hydrateCart(cart, { paymentMethod: req.body.paymentMethod }));
}));

export default r;
