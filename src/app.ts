import express from "express";
import { ShipmentStore } from "./shipments.js";
import { isStatus, parseNewShipment } from "./validate.js";

export function createApp(options: { apiKey?: string } = {}, store = new ShipmentStore()) {
  const app = express();
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use((req, res, next) => {
    if (options.apiKey && req.header("x-api-key") !== options.apiKey) {
      res.status(401).json({ error: "missing or invalid API key" });
      return;
    }
    next();
  });

  app.get("/shipments", (req, res) => {
    const { status } = req.query;
    if (status !== undefined && !isStatus(status)) {
      res.status(400).json({ error: "unknown status" });
      return;
    }
    res.json(store.list(status));
  });

  app.post("/shipments", (req, res) => {
    const parsed = parseNewShipment(req.body);
    if (typeof parsed === "string") {
      res.status(400).json({ error: parsed });
      return;
    }
    res.status(201).json(store.create(parsed));
  });

  app.get("/shipments/:shipmentId", (req, res) => {
    const shipment = store.get(req.params.shipmentId);
    if (!shipment) {
      res.status(404).json({ error: "shipment not found" });
      return;
    }
    res.json(shipment);
  });

  app.post("/shipments/:shipmentId/events", (req, res) => {
    const shipment = store.get(req.params.shipmentId);
    if (!shipment) {
      res.status(404).json({ error: "shipment not found" });
      return;
    }
    const { status, location, note } = req.body ?? {};
    if (!isStatus(status)) {
      res.status(400).json({ error: "status is required and must be a known status" });
      return;
    }
    const result = store.addEvent(shipment, { status, location, note });
    if (result === "final") {
      res.status(409).json({ error: `shipment is already ${shipment.status}` });
      return;
    }
    res.status(201).json(result);
  });

  return app;
}
