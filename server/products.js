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
    const matches = products.filter(
      (p) =>
        (!category || p.category.toLowerCase() === category.toLowerCase()) &&
        [p.name, p.category, p.color, p.material]
          .join(" ")
          .toLowerCase()
          .includes(query),
    );
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json({ products: matches, currency: "INR" });
  };
}
