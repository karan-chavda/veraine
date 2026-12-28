import React, { useState } from "react";
import { matches, clearFilters } from "../shared/browse";
import { money } from "./api";

export function Refine({ pieces, initial, apply }) {
  const [filters, set] = useState(initial);
  const count = pieces.filter((p) => matches(p, filters)).length;
  const types = [...new Set(pieces.map((p) => p.type))].sort();
  const conventional = ["XS", "S", "M", "L", "XL", "XXL", "One size"];
  const rank = (value) =>
    conventional.includes(value)
      ? conventional.indexOf(value)
      : conventional.length;
  const sizes = [
    ...new Set(
      pieces
        .filter((p) => !filters.type || p.type === filters.type)
        .flatMap((p) => p.sizes),
    ),
  ].sort(
    (a, b) => rank(a) - rank(b) || a.localeCompare(b, "en", { numeric: true }),
  );
  const choices = (id, label, options) => (
    <fieldset>
      <legend>{label}</legend>
      <div>
        {options.map((value) => {
          const on = filters[id] === value;
          return (
            <button
              type="button"
              key={value}
              aria-pressed={on}
              onClick={() =>
                set({
                  ...filters,
                  [id]: on ? "" : value,
                  ...(id === "type" ? { size: "" } : {}),
                })
              }
            >
              {id === "maxPrice" ? money(value) : value}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
  return (
    <form
      className="refine"
      onSubmit={(e) => {
        e.preventDefault();
        apply(filters);
      }}
    >
      {choices("type", "Product type", types)}
      {choices("size", "Size", sizes)}
      {choices("maxPrice", "Maximum price", [12000, 20000, 30000, 40000])}
      <label>
        <input
          type="checkbox"
          checked={filters.inStock}
          onChange={(e) => set({ ...filters, inStock: e.target.checked })}
        />{" "}
        In stock only
      </label>
      <div>
        <button className="cta dark" disabled={!count}>
          {count
            ? "Show " + count + (count === 1 ? " piece" : " pieces")
            : "No matching pieces"}
        </button>
        <button
          type="button"
          className="underline continue"
          onClick={() => set(clearFilters)}
        >
          Clear filters
        </button>
      </div>
    </form>
  );
}
