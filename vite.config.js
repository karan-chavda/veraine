import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import products from "./api/products.js";
import checkout from "./api/checkout.js";

// Use the same REST handlers locally and in Vercel Functions.
function api(server) {
  server.middlewares.use(async (req, res, next) => {
    const path = req.url.split("?")[0];
    const handler =
      path === "/api/products"
        ? products
        : path === "/api/checkout"
          ? checkout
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
      handler(req, res);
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
