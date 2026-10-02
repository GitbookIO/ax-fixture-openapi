import { STATUSES, type Address, type NewShipment, type ShipmentStatus } from "./shipments.js";

const isString = (v: unknown): v is string => typeof v === "string" && v.length > 0;

export function isStatus(v: unknown): v is ShipmentStatus {
  return typeof v === "string" && (STATUSES as readonly string[]).includes(v);
}

function isAddress(v: unknown): v is Address {
  if (!v || typeof v !== "object") return false;
  const a = v as Record<string, unknown>;
  return (
    isString(a.line1) &&
    isString(a.city) &&
    isString(a.postalCode) &&
    typeof a.country === "string" &&
    /^[A-Z]{2}$/.test(a.country) &&
    (a.line2 === undefined || typeof a.line2 === "string")
  );
}

export function parseNewShipment(body: unknown): NewShipment | string {
  if (!body || typeof body !== "object") return "body must be a JSON object";
  const b = body as Record<string, unknown>;
  if (!isString(b.reference) || b.reference.length > 64) return "reference is required (max 64 characters)";
  if (!isAddress(b.origin)) return "origin must be a valid address";
  if (!isAddress(b.destination)) return "destination must be a valid address";
  if (b.weightGrams !== undefined && (!Number.isInteger(b.weightGrams) || (b.weightGrams as number) < 1)) {
    return "weightGrams must be a positive integer";
  }
  return {
    reference: b.reference,
    origin: b.origin,
    destination: b.destination,
    ...(b.weightGrams !== undefined && { weightGrams: b.weightGrams as number }),
  };
}
