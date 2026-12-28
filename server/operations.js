import { timingSafeEqual } from "node:crypto";
import { applyChange } from "../shared/operations.js";
import { products } from "./catalog.js";
import { parseBody, permitted, digest } from "./session.js";
export const shopKey = "store/operations";
export async function readStore(store) {
  const { data, etag } = await store.read(shopKey);
  // Keep live merchandising changes as the static collection grows.
  const saved = new Map(data?.products.map((p) => [p.id, p]));
  const catalog = products.map((piece) => {
    const original = saved.get(piece.id);
    return original
      ? { ...piece, price: original.price, stock: original.stock }
      : piece;
  });
  return {
    state: {
      revision: data?.revision ?? 0,
      products: catalog,
      orders: data?.orders ?? [],
    },
    etag,
  };
}
function safe(state) {
  return {
    ...state,
    orders: state.orders.map(({ customer, ...rest }) => rest),
  };
}
export function admin(store) {
  return async (req, res) => {
    res.setHeader("Cache-Control", "private, no-store");
    const secret = process.env.VERAINE_ADMIN_KEY;
    const key = req.headers.authorization;
    if (
      !secret ||
      !key ||
      !permitted(req) ||
      !timingSafeEqual(
        Buffer.from(digest(key)),
        Buffer.from(digest("Bearer " + secret)),
      )
    )
      return res.status(401).json({ error: "Owner key required." });
    try {
      const { state, etag } = await readStore(store);
      if (req.method === "GET") return res.status(200).json(safe(state));
      if (req.method !== "PATCH")
        return res.status(405).json({ error: "Use GET or PATCH." });
      const change = parseBody(req);
      if (change?.revision !== state.revision)
        return res
          .status(409)
          .json({ error: "New data is available. Reload before editing." });
      const next = applyChange(state, change);
      if (!next) return res.status(422).json({ error: "Check your values." });
      if (!(await store.write(shopKey, next, etag)))
        return res.status(409).json({ error: "Reload and try again." });
      return res.status(200).json(safe(next));
    } catch {
      return res
        .status(503)
        .json({ error: "Operations unavailable. Retry shortly." });
    }
  };
}
