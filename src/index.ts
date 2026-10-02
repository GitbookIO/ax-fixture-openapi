import { createApp } from "./app.js";

const port = Number(process.env.PORT ?? 5000);

createApp({ apiKey: process.env.DISPATCH_API_KEY }).listen(port, () => {
  console.log(`dispatch-api listening on http://localhost:${port}`);
});
