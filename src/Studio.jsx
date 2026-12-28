import React, { useState, useEffect } from "react";
import { Plus, Check, X, ArrowRight, ShoppingBag } from "lucide-react";
import { money, photo, request } from "./api";

export default function Studio({ products, initial, addLook, user }) {
  const find = (id) => products.find((p) => p.id === id);
  const entry = (id) => ({
    id,
    size: find(id).sizes.includes("M")
      ? "M"
      : find(id).sizes[Math.floor(find(id).sizes.length / 2)],
  });
  const template = { name: "Riviera evening", items: [4, 5, 2].map(entry) };
  const [draft, set] = useState(
    initial ? { name: initial.name, items: initial.ids.map(entry) } : template,
  );
  const [looks, setLooks] = useState([]);
  const [section, pick] = useState(find(draft.items[0].id).category);
  const [tab, setTab] = useState("edit");
  const [busy, working] = useState(true);
  const [confirm, ask] = useState("");
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [ready, setReady] = useState(false);
  async function sync(method = "GET", item) {
    setError("");
    working(true);
    try {
      const path = "looks" + (item?.id ? "/" + item.id : "");
      const data = await request(
        path,
        method,
        method === "GET" || method === "DELETE"
          ? undefined
          : { name: item.name, items: item.items },
        item?.id ? { "If-Match": '"' + item.version + '"' } : {},
      );
      setLooks(data.looks);
      setReady(true);
      ask("");
      if (method !== "GET") {
        setTab("saved");
        setMsg(
          method === "DELETE"
            ? "Look deleted."
            : method === "POST"
              ? "Look saved."
              : "Changes saved.",
        );
        set(method === "DELETE" ? template : data.looks[0]);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      working(false);
    }
  }
  useEffect(() => {
    sync();
  }, []);
  const edit = (look) => {
    set(look);
    setError("");
    setMsg("");
    ask("");
    setTab("edit");
  };
  const change = (items) => {
    set({ ...draft, items });
    setError("");
  };
  function toggle(id) {
    const selected = draft.items.some((p) => p.id === id);
    if (!selected && draft.items.length >= 4)
      return setError("Remove a piece before adding a fifth.");
    change(
      selected
        ? draft.items.filter((i) => i.id !== id)
        : [...draft.items, entry(id)],
    );
  }
  const total = draft.items.reduce((n, i) => n + find(i.id).price, 0);
  const board = (
    <div className={"board tiles-" + draft.items.length}>
      {!draft.items.length && (
        <img src="/images/detail-4.webp" alt="Silk close-up" />
      )}
      {draft.items.map((i, k) => (
        <button
          key={i.id}
          aria-label={"Make " + find(i.id).name + " the cover"}
          onClick={() =>
            change([i, ...draft.items.filter((j) => j.id !== i.id)])
          }
        >
          <img src={photo(i)} alt={find(i.id).name} />
          <span>0{k + 1}</span>
        </button>
      ))}
      <div>
        <span>VÉRAINE</span>
        <em>{draft.name || "Untitled"}</em>
      </div>
    </div>
  );
  return (
    <div className="studio">
      {board}
      <div className="workbench">
        <div className="tabs">
          <button aria-pressed={tab === "edit"} onClick={() => edit(draft)}>
            Compose
          </button>
          <button
            aria-pressed={tab === "saved"}
            onClick={() => {
              setMsg("");
              setTab("saved");
              ask("");
            }}
          >
            My looks ({looks.length})
          </button>
        </div>
        {tab === "edit" ? (
          <>
            <div className="pair">
              <h3>{draft.id ? "Edit look" : "Style a look"}</h3>
              <button
                className="underline"
                onClick={() => edit({ name: "", items: [] })}
              >
                Start fresh
              </button>
            </div>
            <label className="field">
              Look name
              <input
                maxLength={40}
                value={draft.name}
                onChange={(e) => set({ ...draft, name: e.target.value })}
                placeholder="Name your look"
              />
            </label>
            <p>
              Choose up to four pieces. Tap a photo in the collage to make it
              the cover.
            </p>
            <div className="studio-categories">
              {["Women", "Men", "Accessories"].map((c) => (
                <button
                  key={c}
                  aria-pressed={section === c}
                  onClick={() => pick(c)}
                >
                  {c}
                </button>
              ))}
            </div>
            <div className="swatches">
              {products
                .filter((p) => p.category === section)
                .map((p) => (
                  <button
                    key={p.id}
                    aria-label={p.name}
                    title={p.name}
                    aria-pressed={draft.items.some((i) => i.id === p.id)}
                    onClick={() => toggle(p.id)}
                  >
                    <img src={photo(p)} alt="" />
                    <Check size={14} />
                  </button>
                ))}
            </div>
            {draft.items.map((i) => (
              <div className="piece" key={i.id}>
                <span>{find(i.id).name}</span>
                {find(i.id).sizes.length === 1 ? (
                  <small>One size</small>
                ) : (
                  <select
                    value={i.size}
                    aria-label={"Size of " + find(i.id).name}
                    onChange={(e) =>
                      change(
                        draft.items.map((j) =>
                          j.id === i.id ? { ...j, size: e.target.value } : j,
                        ),
                      )
                    }
                  >
                    {find(i.id).sizes.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                )}
                <button
                  aria-label={"Remove " + find(i.id).name}
                  onClick={() => toggle(i.id)}
                >
                  <X size={15} />
                </button>
              </div>
            ))}
            <button
              className="cta dark"
              onClick={() => sync(draft.id ? "PATCH" : "POST", draft)}
              disabled={
                busy || !ready || !draft.items.length || !draft.name.trim()
              }
            >
              {busy ? "Connecting…" : draft.id ? "Save changes" : "Save look"}
              <span>{money(total)}</span>
            </button>
            <small>
              {user
                ? "Saved to your account."
                : "Guest looks stay separate from account looks and require this browser’s cookie."}
            </small>
          </>
        ) : (
          <>
            <div className="pair">
              <h3>My looks</h3>
              <button
                className="underline"
                onClick={() => edit({ name: "", items: [] })}
              >
                New look <Plus size={14} />
              </button>
            </div>
            {msg && <p role="status">{msg}</p>}
            {!looks.length && (
              <p>
                {busy
                  ? "Loading…"
                  : "Compose and save your first look to see it here."}
              </p>
            )}
            {looks.map((look) => (
              <div className="saved-look" key={look.id}>
                <div className="minis">
                  {look.items.map((i) => (
                    <img key={i.id} alt={find(i.id).name} src={photo(i)} />
                  ))}
                </div>
                <div className="pair">
                  <strong>{look.name}</strong>
                  <span>{money(look.total)}</span>
                </div>
                {confirm === look.id ? (
                  <div className="pair">
                    <button className="underline" onClick={() => ask("")}>
                      Cancel
                    </button>
                    <button
                      disabled={busy}
                      className="underline"
                      onClick={() => sync("DELETE", look)}
                    >
                      Confirm delete
                    </button>
                  </div>
                ) : (
                  <div className="pair">
                    <button className="underline" onClick={() => edit(look)}>
                      Edit
                    </button>
                    <button className="underline" onClick={() => ask(look.id)}>
                      Delete
                    </button>
                    <button onClick={() => setError(addLook(look.items) || "")}>
                      Add look to bag <ShoppingBag size={16} />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </>
        )}
        {error && (
          <p role="alert">
            {error}{" "}
            <button
              className="underline"
              onClick={() => {
                setTab("saved");
                sync();
              }}
            >
              Reload looks
            </button>
          </p>
        )}
      </div>
    </div>
  );
}
