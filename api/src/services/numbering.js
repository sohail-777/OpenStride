import { Counter } from "../models/index.js";
import { randomCode } from "../utils/slug.js";

async function next(key) {
  const c = await Counter.findOneAndUpdate({ _id: key }, { $inc: { seq: 1 } }, { upsert: true, new: true });
  return c.seq;
}
const ymd = () => new Date().toISOString().slice(0, 10).replace(/-/g, "");

export async function nextOrderNumber() {
  const seq = await next(`order-${ymd()}`);
  return `OS-${ymd()}-${String(seq).padStart(4, "0")}`;
}
export async function nextRmaNumber() {
  const seq = await next(`rma-${ymd()}`);
  return `RMA-${ymd()}-${String(seq).padStart(3, "0")}`;
}
export const newSerial = () => `OS${new Date().getFullYear().toString().slice(2)}-${randomCode(4)}-${randomCode(4)}`;
