import { randomBytes, createHash, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { products } from "./catalog.js";
import { readStore } from "./operations.js";

const derive = promisify(scrypt);
const days = 30 * 86400;
export const digest = (value) =>
  createHash("sha256").update(value).digest("hex");
export const token = () => randomBytes(32).toString("hex");
export const cookie = (name, value) =>
  name +
  "=" +
  value +
  "; Path=/; Max-Age=" +
  (value ? days : 0) +
  "; HttpOnly; SameSite=Strict" +
  (process.env.VERCEL ? "; Secure" : "");
const sessionCookie = (token) => cookie("vr_session", token);
const keyFor = (email) => "accounts/" + digest(email);
const derivePassword = async (password, salt) =>
  (
    await derive(password, salt, 64, {
      N: 131072,
      r: 8,
      p: 1,
      maxmem: 192 * 1024 * 1024,
    })
  ).toString("hex");
async function check(password, user) {
  const hash = await derivePassword(password, user?.salt ?? token());
  return (
    Boolean(user) &&
    timingSafeEqual(Buffer.from(user.hash, "hex"), Buffer.from(hash, "hex"))
  );
}
export async function identify(req, store) {
  const match = req.headers.cookie?.match(
    /(?:^|;\s*)vr_session=([a-f0-9]{64})\.([a-f0-9]{64})(?:;|$)/,
  );
  if (!match) return null;
  const key = "accounts/" + match[1];
  const { data, etag } = await store.read(key);
  const hash = digest(match[2]);
  if (!data?.sessions.some((s) => s.hash === hash && s.expires > Date.now()))
    return null;
  return { key, hash, data, etag };
}
export function profile(data, history = []) {
  if (!data) return null;
  const { name, email, wishlist } = data;
  const orders = history
    .filter((o) => o.customer === data.customer)
    .map(({ customer, ...rest }) => rest);
  return { name, email, wishlist, orders };
}
export function parseBody(req) {
  if (
    !req.headers["content-type"]?.startsWith("application/json") ||
    Number(req.headers["content-length"]) > 8192
  )
    return null;
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    if (!body || typeof body !== "object" || JSON.stringify(body).length > 8192)
      return null;
    return body;
  } catch {
    return null;
  }
}
export const permitted = (req) =>
  req.headers["x-veraine"] === "studio" &&
  (!req.headers["sec-fetch-site"] ||
    req.headers["sec-fetch-site"] === "same-origin");
const attempts = new Map();
function throttle(req) {
  const origin =
    req.headers["x-vercel-forwarded-for"] ||
    req.socket?.remoteAddress ||
    "local";
  const now = Date.now();
  const recent = (attempts.get(origin) ?? []).filter((t) => now - t < 60000);
  if (attempts.size > 1024) attempts.clear();
  attempts.set(origin, [...recent, now]);
  return recent.length >= 12;
}

export function account(store, session = false) {
  return async (req, res) => {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Vary", "Cookie");
    const fail = (code, error) => res.status(code).json({ error });
    const respond = async (data, status = 200) =>
      res
        .status(status)
        .json({
          user: profile(
            data,
            data ? (await readStore(store)).state.orders : [],
          ),
        });
    const conflict = () =>
      fail(409, "Your account changed. Refresh and try again.");
    const method = req.method;
    const allowed = session
      ? ["POST", "DELETE"]
      : ["GET", "POST", "PATCH", "DELETE"];
    if (!allowed.includes(method)) {
      res.setHeader("Allow", allowed.join(", "));
      return fail(405, "Unsupported method.");
    }
    if (method !== "GET" && !permitted(req))
      return fail(403, "Open your account on VÉRAINE.");
    const body = parseBody(req);
    try {
      if (method === "POST") {
        if (throttle(req))
          return fail(429, "Please wait a minute before trying again.");
        const name = typeof body?.name === "string" ? body.name.trim() : "";
        const email =
          typeof body?.email === "string"
            ? body.email.trim().toLowerCase()
            : "";
        const password = body?.password;
        if (
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
          email.length > 254 ||
          typeof password !== "string" ||
          password.length < 10 ||
          password.length > 128
        )
          return fail(
            422,
            "Enter an email and a password of 10–128 characters.",
          );
        if (!session && (!name || name.length > 50))
          return fail(422, "Enter a name of up to 50 characters.");
        const key = keyFor(email);
        const { data, etag } = await store.read(key);
        let user;
        if (session) {
          if (!(await check(password, data)))
            return fail(401, "Check your email and password.");
          user = data;
        } else {
          if (data)
            return fail(409, "Unable to create this account. Try signing in.");
          const salt = token();
          user = {
            name,
            email,
            salt,
            hash: await derivePassword(password, salt),
            sessions: [],
            looks: [],
            wishlist: [],
            customer: token(),
          };
        }
        const raw = token();
        user.sessions = [
          { hash: digest(raw), expires: Date.now() + days * 1000 },
          ...user.sessions.filter((s) => s.expires > Date.now()),
        ].slice(0, 5);
        if (!(await store.write(key, user, etag))) return conflict();
        res.setHeader("Set-Cookie", sessionCookie(digest(email) + "." + raw));
        return await respond(user, session ? 200 : 201);
      }
      const who = await identify(req, store);
      if (method === "GET") return await respond(who?.data);
      if (session) {
        if (who) {
          const { key, hash, data, etag } = who;
          data.sessions = data.sessions.filter((s) => s.hash !== hash);
          if (!(await store.write(key, data, etag))) return conflict();
        }
        res.setHeader("Set-Cookie", sessionCookie(""));
        return await respond(null);
      }
      if (!who) return fail(401, "Sign in again to continue.");
      const { data, key, etag } = who;
      if (method === "DELETE") {
        const password = body?.password;
        if (throttle(req))
          return fail(429, "Please wait a minute before trying again.");
        if (
          typeof password !== "string" ||
          password.length > 128 ||
          !(await check(password, data))
        )
          return fail(401, "Check your password.");
        if (!(await store.write(key, null, etag))) return conflict();
        res.setHeader("Set-Cookie", sessionCookie(""));
        return await respond(null);
      }
      if (body?.name !== undefined) {
        if (
          typeof body.name !== "string" ||
          !body.name.trim() ||
          body.name.length > 50
        )
          return fail(422, "Enter a name of up to 50 characters.");
        data.name = body.name.trim();
      } else if (
        typeof body?.saved === "boolean" &&
        products.some((p) => p.id === body.id)
      ) {
        const list = data.wishlist.filter((id) => id !== body.id);
        data.wishlist = body.saved ? [body.id, ...list] : list;
      } else return fail(422, "Invalid account update.");
      if (!(await store.write(key, data, etag))) return conflict();
      return await respond(data);
    } catch (error) {
      console.error("Account storage error", error.name);
      return fail(
        503,
        "Your account is temporarily unavailable. Please retry.",
      );
    }
  };
}
