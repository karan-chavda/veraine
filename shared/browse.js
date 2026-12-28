export const clearFilters = {
  type: "",
  size: "",
  maxPrice: "",
  inStock: false,
};

export function matches(piece, { category, type, size, maxPrice, inStock, q }) {
  if (
    category &&
    category !== "All" &&
    piece.category.toLowerCase() !== category.toLowerCase()
  )
    return false;
  if (type && piece.type.toLowerCase() !== type.toLowerCase()) return false;
  if (size && !piece.sizes.includes(size)) return false;
  if (maxPrice && piece.price > Number(maxPrice)) return false;
  if (inStock && piece.stock === 0) return false;
  const terms = [
    piece.name,
    piece.category,
    piece.color,
    piece.material,
    piece.type,
  ]
    .join(" ")
    .toLowerCase();
  return (
    !q ||
    q
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .every((word) => terms.includes(word))
  );
}
