import { matches as matchesPiece } from "../shared/browse.js";
import { products as fallback } from "./catalog.js";
import { readStore } from "./operations.js";
export function catalog(store) {
  return async (req, res) => {
    if (req.method !== "GET") {
      res.setHeader("Allow", "GET");
      return res.status(405).json({ error: "Use GET." });
    }
    const params = new URL(req.url, "http://localhost").searchParams;
    const category = params.get("category");
    const query = (params.get("q") || "").toLowerCase().trim();
    let products;
    try {
      products = (await readStore(store)).state.products;
    } catch {
      products = fallback;
      res.setHeader("X-Catalog", "fallback");
    }
    const maxPrice = params.get("maxPrice");
    if (
      maxPrice &&
      (!Number.isFinite(Number(maxPrice)) || Number(maxPrice) <= 0)
    )
      return res.status(400).json({ error: "Enter a positive maximum price." });
    const filters = {
      category,
      q: query,
      type: params.get("type"),
      size: params.get("size"),
      maxPrice,
      inStock: params.get("inStock") === "true",
    };
    const matches = products.filter((p) => matchesPiece(p, filters));
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json({ products: matches, currency: "INR" });
  };
}
