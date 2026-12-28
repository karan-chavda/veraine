import { randomUUID } from "node:crypto";
import { quote } from "./catalog.js";
import { identify, parseBody, permitted, profile } from "./session.js";
import { readStore, shopKey } from "./operations.js";
export function checkout(store) {
  return async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    const fail = (code, error) => res.status(code).json({ error });
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST");
      return fail(405, "Use POST.");
    }
    if (!req.headers["content-type"]?.startsWith("application/json"))
      return fail(415, "Send JSON.");
    const body = parseBody(req);
    if (!Array.isArray(body?.items))
      return fail(422, "Check your items, sizes and quantities.");
    try {
      const { state, etag } = await readStore(store);
      const result = quote(body.items, state.products);
      if (!result)
        return fail(
          422,
          "Some pieces are out of stock. Please update your bag.",
        );
      if (!body.save) return res.status(200).json(result);
      if (!permitted(req)) return fail(403, "Use the storefront checkout.");
      if (body.total !== result.total)
        return fail(409, "Pricing has changed. Refresh your bag.");
      const owner = await identify(req, store);
      if (!owner) return fail(401, "Please sign in again.");
      const items = body.items.map(({ id, size, quantity }) => ({
        id,
        size,
        quantity,
      }));
      const order = {
        reference: randomUUID().slice(0, 12).toUpperCase(),
        items,
        total: result.total,
        date: new Date().toISOString(),
        status: "Received",
        customer: owner.data.customer,
      };
      state.orders = [order, ...state.orders].slice(0, 100);
      state.revision++;
      if (!(await store.write(shopKey, state, etag)))
        return fail(409, "Store updated. Please retry.");
      return res
        .status(200)
        .json({ ...result, user: profile(owner.data, state.orders) });
    } catch {
      return fail(503, "Store unavailable. Please retry.");
    }
  };
}
