import React, { useState } from "react";
import { money, photo, request } from "./api";
import { applyChange, stages } from "../shared/operations";
import { ArrowRight, RotateCw } from "lucide-react";
function example(products) {
  return {
    revision: 0,
    products,
    orders: [[4, 5], [1], [2, 3], [6, 7, 8]].map((ids, i) => ({
      reference: "DEMO-00" + (i + 1),
      status: stages[i],
      date: new Date(Date.now() - 86400000 * i).toISOString(),
      items: ids.map((id) => ({
        id,
        size: products.find((p) => p.id === id).sizes.includes("M")
          ? "M"
          : "One size",
        quantity: 1,
      })),
      total: products
        .filter((p) => ids.includes(p.id))
        .reduce((n, p) => n + p.price, 0),
    })),
  };
}
export default function Admin({ products, refresh }) {
  const [data, set] = useState(() => example(products));
  const [key, setKey] = useState("");
  const [search, setSearch] = useState("");
  const [section, go] = useState("Inventory");
  const [busy, working] = useState(false);
  const [note, say] = useState("");
  const [error, alert] = useState("");
  const [edit, choose] = useState(null);
  function show(section) {
    go(section);
    choose(null);
    alert("");
    say("");
  }
  async function update(change, access = key) {
    working(true);
    alert("");
    say("");
    try {
      const action = change ? { ...change, revision: data.revision } : null;
      const next = access
        ? await request("admin", action ? "PATCH" : "GET", action, {
            Authorization: "Bearer " + access,
          })
        : action
          ? applyChange(data, action)
          : example(products);
      if (!next) throw Error("Check stock and price.");
      setKey(access);
      set(next);
      choose(null);
      if (change) {
        say(
          access
            ? "Live store updated."
            : "Sandbox updated. The public store is unchanged.",
        );
        if (access) refresh();
      } else show("Inventory");
    } catch (e) {
      alert(e.message);
    } finally {
      working(false);
    }
  }
  const value = data.orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((n, o) => n + o.total, 0);
  const inventory = data.products.filter((p) =>
    [p.name, p.color, p.category, p.type]
      .join(" ")
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );
  return (
    <div className="operations">
      <div className="pair">
        <span className="eyebrow">
          {key ? "Live operations" : "Interactive sandbox"}
        </span>
        <button
          className="underline"
          onClick={() =>
            key
              ? update(null, "")
              : show(section === "Owner" ? "Inventory" : "Owner")
          }
        >
          {key
            ? "Leave owner mode"
            : section === "Owner"
              ? "Back to preview"
              : "Owner access"}
        </button>
      </div>
      {section === "Owner" ? (
        <form
          className="unlock"
          onSubmit={(e) => {
            e.preventDefault();
            update(null, e.target.elements.access.value);
          }}
        >
          <h3>Store management</h3>
          <p>
            Enter the private project key to manage the live catalog and demo
            orders.
          </p>
          <label className="field">
            Owner key
            <input name="access" type="password" autoComplete="off" required />
          </label>
          <button className="cta dark" disabled={busy}>
            Unlock panel <ArrowRight size={18} />
          </button>
        </form>
      ) : (
        <>
          <div className="stats">
            {[
              ["Demo order value", money(value)],
              ["Orders", data.orders.length],
              [
                "Pieces in stock",
                data.products.reduce((n, p) => n + (p.stock ?? 0), 0),
              ],
            ].map(([label, v]) => (
              <div key={label}>
                <small>{label}</small>
                <h3>{v}</h3>
              </div>
            ))}
          </div>
          <div className="tabs">
            {["Inventory", "Orders"].map((s) => (
              <button
                key={s}
                aria-pressed={section === s}
                onClick={() => show(s)}
              >
                {s}
              </button>
            ))}
            <button disabled={busy} onClick={() => update()}>
              <RotateCw size={14} />
              {key ? "Refresh" : "Reset"}
            </button>
          </div>
          {!key && (
            <small>
              Sample orders and a copy of the catalog. Changes reset when you
              leave.
            </small>
          )}
          {note && <p role="status">{note}</p>}
          {section === "Inventory" && (
            <>
              <label className="field">
                Find a piece
                <input
                  type="search"
                  placeholder="Name, colour or category"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    choose(null);
                  }}
                />
              </label>
              {!inventory.length && <p>No matching pieces.</p>}
            </>
          )}
          {section === "Inventory" ? (
            inventory.map((p) => (
              <div className="stock-row" key={p.id}>
                <img src={photo(p)} alt="" />
                {edit === p.id ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const f = e.target.elements;
                      update({
                        type: "product",
                        id: p.id,
                        price: Number(f.price.value),
                        stock: Number(f.stock.value),
                      });
                    }}
                  >
                    <label>
                      Price ₹
                      <input
                        name="price"
                        aria-label="Price"
                        type="number"
                        min="1"
                        max="10000000"
                        defaultValue={p.price}
                        required
                      />
                    </label>
                    <label>
                      Stock
                      <input
                        name="stock"
                        aria-label="Stock"
                        type="number"
                        min="0"
                        max="999"
                        defaultValue={p.stock}
                        required
                      />
                    </label>
                    <button className="underline" disabled={busy}>
                      Save
                    </button>
                    <button type="button" onClick={() => choose(null)}>
                      Cancel
                    </button>
                  </form>
                ) : (
                  <>
                    <div>
                      {p.name}
                      <small>{money(p.price)}</small>
                    </div>
                    <span>{p.stock ? p.stock + " in stock" : "Sold out"}</span>
                    <button
                      className="underline"
                      disabled={busy}
                      onClick={() => choose(p.id)}
                    >
                      Edit
                    </button>
                  </>
                )}
              </div>
            ))
          ) : (
            <>
              {!data.orders.length && (
                <p>Signed-in demo orders will appear here.</p>
              )}
              {data.orders.map((o) => (
                <div className="order" key={o.reference}>
                  <div className="pair">
                    <strong>№ {o.reference}</strong>
                    <span>{money(o.total)}</span>
                    <select
                      aria-label={"Status " + o.reference}
                      disabled={busy}
                      value={o.status}
                      onChange={(e) =>
                        update({
                          type: "order",
                          reference: o.reference,
                          status: e.target.value,
                        })
                      }
                    >
                      {stages.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <small>
                    {new Date(o.date).toLocaleDateString("en-IN")} ·{" "}
                    {o.items
                      .map(
                        (i) =>
                          data.products.find((p) => p.id === i.id).name +
                          " / " +
                          i.size +
                          " × " +
                          i.quantity,
                      )
                      .join(" · ")}
                  </small>
                </div>
              ))}
            </>
          )}
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
