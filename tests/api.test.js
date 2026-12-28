import { test } from "node:test";
import assert from "node:assert/strict";
import { products, quote } from "../server/catalog.js";
import getProducts from "../api/products.js";
import checkout from "../api/checkout.js";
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
test("every product has a unique ID and an image", () => {
  assert.equal(new Set(products.map((p) => p.id)).size, products.length);
  for (const p of products)
    assert.ok(existsSync("public/images/" + p.id + ".webp"));
});
test("filter category and search together", () => {
  const res = response();
  getProducts(
    { method: "GET", url: "/api/products?category=women&q=LEATHER" },
    res,
  );
  assert.equal(res.code, 200);
  assert.deepEqual(
    res.data.products.map((p) => p.id),
    [1],
  );
});
test("price comes from catalog even if request includes a price", () => {
  const res = response();
  checkout(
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
test("invalid sizes, items, quantities and duplicate lines are rejected", () => {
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
test("reject wrong HTTP method or body", () => {
  const res = response();
  checkout({ method: "GET" }, res);
  assert.equal(res.code, 405);
  checkout(
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{}",
    },
    res,
  );
  assert.equal(res.code, 422);
});
