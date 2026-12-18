import crypto from "crypto";

// Courier adapter. Without Shiprocket credentials a deterministic mock is used so the whole
// flow (serviceability, shipment creation, tracking) works in development.
// To go live implement the same three functions against the Shiprocket REST API.
const METRO = ["11", "12", "40", "56", "60", "50", "70"];

export async function checkServiceability(pin) {
  if (!/^[1-9]\d{5}$/.test(pin)) return { serviceable: false, reason: "invalid" };
  if (pin.startsWith("9") || pin.startsWith("19")) return { serviceable: false, reason: "unserviceable" };
  const metro = METRO.some((p) => pin.startsWith(p));
  return { serviceable: true, etaDays: metro ? [2, 4] : [4, 7], cod: !pin.startsWith("79") };
}

export async function createShipment(order) {
  const awb = "OS" + crypto.randomInt(10 ** 9, 10 ** 10 - 1);
  const courier = ["Delhivery", "Blue Dart", "Ecom Express", "DTDC"][crypto.randomInt(0, 4)];
  const eta = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
  return { courier, awb, eta, trackingUrl: `https://track.openstride.in/${awb}` };
}

export async function cancelShipment() {
  return { cancelled: true };
}
