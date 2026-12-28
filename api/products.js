import { products } from "../server/catalog.js";

export default function productsApi(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Use GET." });
  }
  const params = new URL(req.url, "http://localhost").searchParams;
  const category = params.get("category");
  const query = (params.get("q") || "").toLowerCase().trim();
  const matches = products.filter(
    (p) =>
      (!category || p.category.toLowerCase() === category.toLowerCase()) &&
      [p.name, p.category, p.color, p.material]
        .join(" ")
        .toLowerCase()
        .includes(query),
  );
  res.setHeader(
    "Cache-Control",
    "public, s-maxage=300, stale-while-revalidate=60",
  );
  return res.status(200).json({ products: matches, currency: "INR" });
}
