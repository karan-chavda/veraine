import { quote } from "../server/catalog.js";

export default function checkout(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Use POST." });
  }
  if (!req.headers["content-type"]?.startsWith("application/json"))
    return res.status(415).json({ error: "Send JSON." });
  let body = req.body;
  try {
    if (typeof body === "string") body = JSON.parse(body);
  } catch {
    return res.status(400).json({ error: "Invalid JSON." });
  }
  const result = quote(body?.items);
  if (!result)
    return res
      .status(422)
      .json({ error: "Check your items, sizes and quantities." });
  return res.status(200).json(result);
}
