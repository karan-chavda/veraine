const womenswear = ["XS", "S", "M", "L", "XL"];
const menswear = ["S", "M", "L", "XL", "XXL"];
const single = ["One size"];

export const products = [
  {
    id: 1,
    name: "Siena Leather Trench",
    category: "Women",
    color: "Oxblood",
    price: 48500,
    sizes: womenswear,
    description:
      "A sweeping leather trench with an oversized collar and a self-tie belt. Wear it open for a relaxed line or cinch it at the waist.",
    material:
      "Lamb leather with a satin lining. Specialist leather clean only.",
  },
  {
    id: 2,
    name: "Lune Shoulder Bag",
    category: "Accessories",
    color: "Noir",
    price: 26900,
    sizes: single,
    description:
      "A curved shoulder bag with a short strap and brushed gold hardware. A recessed zip keeps the silhouette uninterrupted.",
    material: "Smooth calf leather. 28 × 15 × 7 cm. Store in a dust bag.",
  },
  {
    id: 3,
    name: "Como Suede Blouson",
    category: "Men",
    color: "Espresso",
    price: 36900,
    sizes: menswear,
    description:
      "A soft suede jacket with a pointed collar, silver zip and a relaxed shoulder. Cut to sit just above the hip.",
    material: "Goat suede with a cotton lining. Specialist suede clean only.",
  },
  {
    id: 4,
    name: "Alba Silk Dress",
    category: "Women",
    color: "Ivory",
    price: 32500,
    sizes: womenswear,
    description:
      "Silk falls from one shoulder into soft folds that gather at the hip. A fluid evening silhouette with a concealed side zip.",
    material: "Silk satin. Dry clean only.",
  },
  {
    id: 5,
    name: "Forma Drop Earrings",
    category: "Accessories",
    color: "Gold",
    price: 8900,
    sizes: single,
    description:
      "Sculpted drops with an irregular open centre. Each earring moves gently on a polished hinge.",
    material:
      "Gold-plated brass. 4 cm drop. Keep dry and polish with a soft cloth.",
  },
  {
    id: 6,
    name: "Milano Wool Overcoat",
    category: "Men",
    color: "Charcoal",
    price: 42000,
    sizes: menswear,
    description:
      "Double-breasted tailoring in dense brushed wool, finished with broad peak lapels. The cut leaves room for a winter knit.",
    material: "90% wool, 10% cashmere. Dry clean only.",
  },
  {
    id: 7,
    name: "Nera Ribbed Knit",
    category: "Women",
    color: "Black",
    price: 12900,
    sizes: womenswear,
    description:
      "A close-fitting rib knit with a wide folded neckline that sits just off the shoulder. Pairs with high-waisted tailoring.",
    material: "Fine merino wool. Hand wash cold and dry flat.",
  },
  {
    id: 8,
    name: "Sole Oval Sunglasses",
    category: "Accessories",
    color: "Black",
    price: 14500,
    sizes: single,
    description:
      "A slim oval frame with sculpted temples and dark smoke lenses. The softly rounded edges catch the light.",
    material:
      "Polished acetate. Lens width 52 mm, bridge 19 mm. Clean with microfibre.",
  },
];

export function quote(items, inventory = products) {
  if (!Array.isArray(items) || items.length === 0 || items.length > 32)
    return null;
  const seen = new Set();
  const quantities = new Map();
  let total = 0;
  for (const item of items) {
    const product = inventory.find((p) => p.id === item?.id);
    if (
      !product ||
      !product.sizes.includes(item.size) ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 9
    )
      return null;
    const key = item.id + "-" + item.size;
    if (seen.has(key)) return null;
    seen.add(key);
    const units = (quantities.get(item.id) ?? 0) + item.quantity;
    if (units > product.stock) return null;
    quantities.set(item.id, units);
    total += product.price * item.quantity;
  }
  return { total, currency: "INR", demo: true };
}
