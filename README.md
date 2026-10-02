# dispatch-api

Shipment tracking API for small logistics teams. Create shipments, record tracking events as parcels move, and look up their current status.

The API contract lives in [`openapi.yaml`](openapi.yaml) (OpenAPI 3.1) and is the source of truth for request and response shapes.

## Running locally

```bash
npm install
DISPATCH_API_KEY=dev-key npm run dev
```

The server listens on `http://localhost:5000`. Set `PORT` to change it. When `DISPATCH_API_KEY` is set, every request except `GET /health` must send it in the `x-api-key` header.

## Example

```bash
curl -X POST http://localhost:5000/shipments \
  -H 'content-type: application/json' \
  -H 'x-api-key: dev-key' \
  -d '{
    "reference": "ORD-1001",
    "origin": { "line1": "1 Main St", "city": "Lyon", "postalCode": "69001", "country": "FR" },
    "destination": { "line1": "22 Rue de Rivoli", "city": "Paris", "postalCode": "75004", "country": "FR" }
  }'
```

## Endpoints

| Method | Path                               | Description               |
| ------ | ---------------------------------- | ------------------------- |
| GET    | `/health`                          | Liveness check            |
| GET    | `/shipments`                       | List shipments            |
| POST   | `/shipments`                       | Create a shipment         |
| GET    | `/shipments/{shipmentId}`          | Get a shipment            |
| POST   | `/shipments/{shipmentId}/events`   | Record a tracking event   |

## Scripts

- `npm run dev` – start with reload on change
- `npm run build` – compile TypeScript to `dist/`
- `npm start` – run the compiled server
- `npm test` – run the test suite

## License

MIT
