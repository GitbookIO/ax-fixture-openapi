import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { createApp } from "../src/app.js";

let server: Server;
let base: string;
const headers = { "content-type": "application/json", "x-api-key": "k" };
const address = { line1: "1 Main St", city: "Lyon", postalCode: "69001", country: "FR" };

before(async () => {
  server = createApp({ apiKey: "k" }).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://localhost:${(server.address() as AddressInfo).port}`;
});

after(() => {
  server.close();
});

test("shipment lifecycle", async () => {
  const created = await fetch(`${base}/shipments`, {
    method: "POST",
    headers,
    body: JSON.stringify({ reference: "ORD-1001", origin: address, destination: address }),
  });
  assert.equal(created.status, 201);
  const shipment = await created.json();
  assert.equal(shipment.status, "created");

  const moved = await fetch(`${base}/shipments/${shipment.id}/events`, {
    method: "POST",
    headers,
    body: JSON.stringify({ status: "delivered", location: "Lyon" }),
  });
  assert.equal(moved.status, 201);
  assert.equal((await moved.json()).events.length, 2);

  const again = await fetch(`${base}/shipments/${shipment.id}/events`, {
    method: "POST",
    headers,
    body: JSON.stringify({ status: "in_transit" }),
  });
  assert.equal(again.status, 409);

  const listed = await (await fetch(`${base}/shipments?status=delivered`, { headers })).json();
  assert.equal(listed.length, 1);
});

test("invalid shipments are rejected", async () => {
  const res = await fetch(`${base}/shipments`, {
    method: "POST",
    headers,
    body: JSON.stringify({ reference: "x", origin: address, destination: { ...address, country: "France" } }),
  });
  assert.equal(res.status, 400);
});

test("requests need an API key", async () => {
  const res = await fetch(`${base}/shipments`);
  assert.equal(res.status, 401);
});
