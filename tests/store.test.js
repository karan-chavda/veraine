import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { localStore } from "../server/local-store.js";
import { lookbook } from "../server/lookbook.js";
import { account } from "../server/session.js";
import { admin } from "../server/operations.js";
import { checkout } from "../server/orders.js";
import { catalog } from "../server/products.js";

function client(store) {
  const routes = {
    looks: lookbook(store),
    account: account(store),
    session: account(store, true),
    admin: admin(store),
    checkout: checkout(store),
    products: catalog(store),
  };
  const cookies = new Map();
  return async function ask(method, path, body, headers = {}) {
    const req = {
      method,
      url: "/api/" + path,
      body,
      headers: {
        cookie: [...cookies.values()].join("; "),
        "content-type": "application/json",
        "x-veraine": "studio",
        ...headers,
      },
    };
    const res = {
      setHeader(k, v) {
        if (k === "Set-Cookie") cookies.set(v.split("=")[0], v.split(";")[0]);
      },
      status(n) {
        this.code = n;
        return this;
      },
      json(data) {
        this.body = data;
      },
    };
    await routes[path.split("/")[0]](req, res);
    return { code: res.code, ...res.body };
  };
}
const look = { name: "Sera", items: [{ id: 4, size: "M" }] };
test("lookbook CRUD, private reads and stale edit handling", async () => {
  const db = localStore(),
    a = client(db),
    b = client(db);
  await a("GET", "looks");
  const created = await a("POST", "looks", look);
  assert.equal(created.code, 201);
  const path = "looks/" + created.looks[0].id;
  assert.equal((await a("GET", path)).look.total, 32500);
  assert.equal((await b("GET", path)).code, 404);
  const headers = { "if-match": '"1"' };
  assert.equal(
    (await a("PATCH", path, { ...look, name: "New" }, headers)).looks[0].name,
    "New",
  );
  assert.equal((await a("PATCH", path, look, headers)).code, 409);
  assert.equal(
    (await a("DELETE", path, undefined, { "if-match": '"2"' })).code,
    200,
  );
  assert.deepEqual((await a("GET", "looks")).looks, []);
});
test("invalid look data is rejected before saving", async () => {
  const ask = client(localStore());
  await ask("GET", "looks");
  for (const items of [
    [],
    [...look.items, ...look.items],
    [{ id: 1, size: "Bad" }],
    [{ id: 99, size: "S" }],
  ])
    assert.equal(
      (await ask("POST", "looks", { name: "Test", items })).code,
      422,
    );
});
test("customer session, saved preferences, demo order and deletion", async () => {
  const db = localStore(),
    a = client(db),
    b = client(db);
  const form = {
    name: "Guest",
    email: "guest@example.test",
    password: randomUUID(),
  };
  assert.equal((await a("POST", "account", form)).code, 201);
  assert.equal(
    (await a("PATCH", "account", { id: 1, saved: true })).user.wishlist[0],
    1,
  );
  await a("GET", "looks");
  assert.equal((await a("POST", "looks", look)).code, 201);
  const order = {
    items: [{ ...look.items[0], quantity: 1 }],
    save: true,
    total: 32500,
  };
  assert.equal((await a("POST", "checkout", order)).user.orders.length, 1);
  assert.equal((await b("POST", "checkout", order)).code, 401);
  assert.equal((await a("DELETE", "session")).user, null);
  assert.equal((await a("GET", "account")).user, null);
  const login = await b("POST", "session", form);
  assert.deepEqual(login.user.wishlist, [1]);
  assert.equal(login.user.orders[0].total, 32500);
  assert.equal(login.user.hash, undefined);
  assert.equal((await b("GET", "looks")).looks.length, 1);
  assert.equal((await b("DELETE", "account", form)).user, null);
  assert.equal((await b("GET", "account")).user, null);
});
test("owner gate, live price and inventory, optimistic updates", async () => {
  process.env.VERAINE_ADMIN_KEY = randomUUID();
  const ask = client(localStore());
  const headers = { authorization: "Bearer " + process.env.VERAINE_ADMIN_KEY };
  const change = {
    type: "product",
    id: 1,
    stock: 0,
    price: 12000,
    revision: 0,
  };
  assert.equal((await ask("PATCH", "admin", change)).code, 401);
  assert.equal((await ask("PATCH", "admin", change, headers)).code, 200);
  assert.equal((await ask("PATCH", "admin", change, headers)).code, 409);
  assert.equal((await ask("GET", "products")).products[0].price, 12000);
  assert.equal(
    (
      await ask("POST", "checkout", {
        items: [{ id: 1, size: "S", quantity: 1 }],
      })
    ).code,
    422,
  );
  delete process.env.VERAINE_ADMIN_KEY;
});
