import { localStore } from "./server/local-store.js";
import { homedir } from "node:os";
import { join } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { catalog } from "./server/products.js";
import { admin } from "./server/operations.js";
import { checkout } from "./server/orders.js";
import { account } from "./server/session.js";
import { lookbook } from "./server/lookbook.js";

// Use the same REST handlers locally and in Vercel Functions.
function api(server) {
  const store = localStore(join(homedir(), ".veraine-local.sqlite"));
  const products = catalog(store),
    operations = admin(store);
  const looks = lookbook(store),
    users = account(store),
    sessions = account(store, true),
    orders = checkout(store);
  server.middlewares.use(async (req, res, next) => {
    const path = req.url.split("?")[0];
    const handler = /^\/api\/looks(\/[^/]+)?\/?$/.test(path)
      ? looks
      : path === "/api/admin"
        ? operations
        : path === "/api/account"
          ? users
          : path === "/api/session"
            ? sessions
            : path === "/api/products"
              ? products
              : path === "/api/checkout"
                ? orders
                : null;
    if (!handler) return next();
    res.status = (code) => {
      res.statusCode = code;
      return res;
    };
    res.json = (data) => {
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify(data));
    };
    try {
      req.body = "";
      for await (const chunk of req) {
        if (req.body.length + chunk.length > 32768)
          return res.status(413).json({ error: "Request too large." });
        req.body += chunk.toString();
      }
      await handler(req, res);
    } catch (error) {
      next(error);
    }
  });
}
export default defineConfig({
  plugins: [
    react(),
    { name: "local-api", configureServer: api, configurePreviewServer: api },
  ],
});
