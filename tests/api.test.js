import { test } from "node:test";
import assert from "node:assert/strict";
import { products, quote } from "../server/catalog.js";
import { catalog } from "../server/products.js";
import { localStore } from "../server/local-store.js";
const db = localStore();
const getProducts = catalog(db);
import { checkout as createCheckout } from "../server/orders.js";
const checkout = createCheckout(db);
import { existsSync } from "node:fs";

function response() {
  return {
    setHeader() {},
    status(code) {
      this.code = code;
      return this;
    },
    json(data) {
      this.data = data;
    },
  };
}
const item = { id: 1, size: "M", quantity: 2 };
test("every product has a unique ID and an image", async () => {
  assert.equal(new Set(products.map((p) => p.id)).size, products.length);
  for (const p of products)
    assert.ok(existsSync("public/images/" + p.id + ".webp"));
});
test("filter category and search together", async () => {
  const res = response();
  await getProducts(
    { method: "GET", url: "/api/products?category=women&q=LEATHER" },
    res,
  );
  assert.equal(res.code, 200);
  assert.deepEqual(
    res.data.products.map((p) => p.id),
    [1],
  );
});
test("price comes from catalog even if request includes a price", async () => {
  const res = response();
  await checkout(
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: {
        items: [
          { ...item, price: 1 },
          { id: 2, size: "One size", quantity: 1 },
        ],
      },
    },
    res,
  );
  assert.equal(res.code, 200);
  assert.deepEqual(res.data, { demo: true, currency: "INR", total: 123900 });
});
test("invalid sizes, items, quantities and duplicate lines are rejected", async () => {
  for (const input of [
    [],
    null,
    [null],
    [item, item],
    [{ ...item, size: "XXL" }],
    [{ ...item, id: 999 }],
    ...[0, -1, 1.5, 10, "1"].map((quantity) => [{ ...item, quantity }]),
  ])
    assert.equal(quote(input), null);
});
test("reject wrong HTTP method or body", async () => {
  const res = response();
  await checkout({ method: "GET" }, res);
  assert.equal(res.code, 405);
  await checkout(
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{}",
    },
    res,
  );
  assert.equal(res.code, 422);
});

import { readStore, shopKey } from "../server/operations.js";
test("older store snapshots retain prices, stock and orders while adding new pieces", async () => {
  const store = localStore();
  const orders = [{ reference: "DEMO", total: 5000 }];
  const prior = products
    .slice(0, 8)
    .map(({ id, price, stock }) => ({ id, price, stock }));
  prior[0].price = 5000;
  prior[0].stock = 0;
  store.write(shopKey, { products: prior, orders, revision: 3 });
  const { state } = await readStore(store);
  assert.equal(state.revision, 3);
  assert.deepEqual(state.orders, orders);
  assert.equal(state.products[0].price, 5000);
  assert.equal(state.products[0].stock, 0);
  assert.equal(state.products[0].type, "Outerwear");
  assert.equal(state.products.length, 24);
  for (const category of ["Women", "Men", "Accessories"])
    assert.equal(
      state.products.filter((p) => p.category === category).length,
      8,
    );
  const res = response();
  await catalog(store)(
    { method: "GET", url: "/api/products?inStock=true" },
    res,
  );
  assert.equal(res.data.products.length, 23);
});
test("combine footwear size, type and budget, and reject invalid budgets", async () => {
  const res = response();
  await getProducts(
    {
      method: "GET",
      url: "/api/products?type=shoes&size=EU+40&maxPrice=20000",
    },
    res,
  );
  assert.deepEqual(
    res.data.products.map((p) => p.id),
    [19],
  );
  await getProducts(
    { method: "GET", url: "/api/products?maxPrice=invalid" },
    res,
  );
  assert.equal(res.code, 400);
});
test("checkout uses restocked amounts and enforces stock across size variants", async () => {
  const store = localStore();
  store.write(shopKey, {
    products: [{ id: 4, price: 30000, stock: 7 }],
    orders: [],
    revision: 3,
  });
  const res = response();
  for (const [quantity, expected] of [
    [2, 200],
    [3, 422],
  ]) {
    await createCheckout(store)(
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: {
          items: [
            { id: 4, size: "S", quantity: 5 },
            { id: 4, size: "M", quantity },
          ],
        },
      },
      res,
    );
    assert.equal(res.code, expected);
    if (expected === 200) assert.equal(res.data.total, 210000);
  }
});
