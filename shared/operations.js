export const stages = [
  "Received",
  "Preparing",
  "Dispatched",
  "Delivered",
  "Cancelled",
];
export function applyChange(state, change) {
  if (!change || change.revision !== state.revision) return null;
  const next = { ...state, revision: state.revision + 1 };
  if (change.type === "product") {
    const { id, stock, price } = change;
    if (
      !Number.isInteger(stock) ||
      stock < 0 ||
      stock > 999 ||
      !Number.isInteger(price) ||
      price < 1 ||
      price > 10000000 ||
      !state.products.some((p) => p.id === id)
    )
      return null;
    next.products = state.products.map((p) =>
      p.id === id ? { ...p, price, stock } : p,
    );
  } else if (change.type === "order") {
    if (
      !state.orders.some((o) => o.reference === change.reference) ||
      !stages.includes(change.status)
    )
      return null;
    next.orders = state.orders.map((o) =>
      o.reference === change.reference ? { ...o, status: change.status } : o,
    );
  } else return null;
  return next;
}
