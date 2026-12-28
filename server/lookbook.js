import { identify } from "./session.js";
import { readStore } from "./operations.js";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { products } from "./catalog.js";

const productById = new Map(products.map((p) => [p.id, p]));
const maxLooks = 12;
const sessionAge = 30 * 86400;

function normalize(body) {
  const name =
    typeof body?.name === "string"
      ? body.name.trim().replace(/\s+/gu, " ")
      : "";
  if (
    !name ||
    name.length > 40 ||
    !Array.isArray(body.items) ||
    body.items.length < 1 ||
    body.items.length > 4
  )
    return null;
  const ids = new Set();
  const items = [];
  for (const item of body.items) {
    const p = productById.get(item?.id);
    if (!p || ids.has(p.id) || !p.sizes.includes(item.size)) return null;
    ids.add(p.id);
    items.push({ id: p.id, size: item.size });
  }
  return { name, items };
}
function present(look, inventory) {
  return {
    ...look,
    total: look.items.reduce(
      (n, item) => n + inventory.find((p) => p.id === item.id).price,
      0,
    ),
    currency: "INR",
  };
}

// The opaque guest key is never used as a public ID. Each browser owns one
// bounded document. Versions protect individual looks, ETags protect the document.
export function lookbook(store) {
  return async function handle(req, res) {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Vary", "Cookie");
    const fail = (code, error) => res.status(code).json({ error });
    const path = new URL(req.url, "http://localhost").pathname.replace(
      /\/$/,
      "",
    );
    const id =
      req.query?.id ?? (path.startsWith("/api/looks/") ? path.slice(11) : "");
    const allowed = id ? ["GET", "PATCH", "DELETE"] : ["GET", "POST"];
    if (!allowed.includes(req.method)) {
      res.setHeader("Allow", allowed.join(", "));
      return fail(405, "Unsupported method.");
    }
    const read = req.method === "GET";
    if (
      req.headers["sec-fetch-site"] === "cross-site" ||
      (!read && req.headers["x-veraine"] !== "studio")
    )
      return fail(403, "Open the studio on VÉRAINE.");
    let key = req.headers.cookie?.match(
      /(?:^|;\s*)vr_guest=([a-f0-9]{64})(?:;|$)/,
    )?.[1];
    if (!key) {
      if (!read && !req.headers.cookie?.includes("vr_session="))
        return fail(
          401,
          "Allow cookies to save a look, then reopen the studio.",
        );
      key = randomBytes(32).toString("hex");
    }
    if (read)
      res.setHeader(
        "Set-Cookie",
        "vr_guest=" +
          key +
          "; Path=/; Max-Age=" +
          sessionAge +
          "; HttpOnly; SameSite=Strict" +
          (process.env.VERCEL ? "; Secure" : ""),
      );
    const guest = "guests/" + createHash("sha256").update(key).digest("hex");
    let input;
    if (["POST", "PATCH"].includes(req.method)) {
      if (!req.headers["content-type"]?.startsWith("application/json"))
        return fail(415, "Use JSON.");
      if (Number(req.headers["content-length"]) > 4096)
        return fail(413, "Request too large.");
      try {
        const body =
          typeof req.body === "string" ? JSON.parse(req.body) : req.body;
        if (JSON.stringify(body ?? {}).length > 4096)
          return fail(413, "Request too large.");
        input = normalize(body);
      } catch {
        return fail(400, "Invalid JSON.");
      }
      if (!input)
        return fail(
          422,
          "Use a title of 1–40 characters and 1–4 distinct pieces with valid sizes.",
        );
    }
    const conflict = () =>
      fail(
        409,
        "Another tab changed your lookbook. Reload the looks to continue.",
      );
    try {
      const who = await identify(req, store);
      const owner = who?.key ?? guest;
      const { data, etag } = who ?? (await store.read(owner));
      const looks = data?.looks ?? [];
      const inventory = (await readStore(store)).state.products;
      const show = (look) => present(look, inventory);
      const existing = looks.find((look) => look.id === id);
      if (id && !existing)
        return fail(404, "This look is no longer in your lookbook.");
      if (read)
        return res
          .status(200)
          .json(id ? { look: show(existing) } : { looks: looks.map(show) });
      if (existing) {
        if (!req.headers["if-match"])
          return fail(428, "Supply the current version.");
        if (req.headers["if-match"] !== '"' + existing.version + '"')
          return conflict();
      } else if (looks.length >= maxLooks)
        return fail(
          422,
          "Your lookbook has 12 looks. Remove one to save another.",
        );
      const remaining = looks.filter((look) => look.id !== id);
      const remove = req.method === "DELETE";
      const now = new Date().toISOString();
      const next = remove
        ? null
        : {
            ...input,
            id: existing?.id ?? randomUUID(),
            version: (existing?.version ?? 0) + 1,
            createdAt: existing?.createdAt ?? now,
            updatedAt: now,
          };
      const updated = remove ? remaining : [next, ...remaining];
      if (
        !(await store.write(
          owner,
          who
            ? { ...data, looks: updated }
            : updated.length
              ? { looks: updated }
              : null,
          etag,
        ))
      )
        return conflict();
      if (next) res.setHeader("Location", "/api/looks/" + next.id);
      return res
        .status(req.method === "POST" ? 201 : 200)
        .json({ looks: updated.map(show) });
    } catch (error) {
      console.error("Lookbook storage error", error.name);
      return fail(503, "The studio is temporarily unavailable. Please retry.");
    }
  };
}
