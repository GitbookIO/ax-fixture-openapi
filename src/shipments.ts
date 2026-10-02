import { randomUUID } from "node:crypto";

export const STATUSES = ["created", "in_transit", "out_for_delivery", "delivered", "cancelled"] as const;
export type ShipmentStatus = (typeof STATUSES)[number];

export interface Address {
  line1: string;
  line2?: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface TrackingEvent {
  status: ShipmentStatus;
  location?: string;
  note?: string;
  occurredAt: string;
}

export interface NewShipment {
  reference: string;
  origin: Address;
  destination: Address;
  weightGrams?: number;
}

export interface Shipment extends NewShipment {
  id: string;
  status: ShipmentStatus;
  createdAt: string;
  events: TrackingEvent[];
}

const FINAL: ShipmentStatus[] = ["delivered", "cancelled"];

export class ShipmentStore {
  private shipments = new Map<string, Shipment>();

  list(status?: ShipmentStatus): Shipment[] {
    return [...this.shipments.values()]
      .filter((s) => !status || s.status === status)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  get(id: string): Shipment | undefined {
    return this.shipments.get(id);
  }

  create(input: NewShipment): Shipment {
    const now = new Date().toISOString();
    const shipment: Shipment = {
      ...input,
      id: randomUUID(),
      status: "created",
      createdAt: now,
      events: [{ status: "created", occurredAt: now }],
    };
    this.shipments.set(shipment.id, shipment);
    return shipment;
  }

  addEvent(shipment: Shipment, event: Omit<TrackingEvent, "occurredAt">): Shipment | "final" {
    if (FINAL.includes(shipment.status)) return "final";
    shipment.events.push({ ...event, occurredAt: new Date().toISOString() });
    shipment.status = event.status;
    return shipment;
  }
}
