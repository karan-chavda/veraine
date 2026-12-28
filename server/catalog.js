const womenswear = ["XS", "S", "M", "L", "XL"];
const menswear = ["S", "M", "L", "XL", "XXL"];
const single = ["One size"];

export const products = [
  {
    id: 1,
    type: "Outerwear",
    stock: 8,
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
    type: "Bags",
    stock: 6,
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
    type: "Outerwear",
    stock: 14,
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
    type: "Dresses",
    stock: 4,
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
    type: "Jewellery",
    stock: 16,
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
    type: "Outerwear",
    stock: 7,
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
    type: "Knitwear",
    stock: 9,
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
    type: "Eyewear",
    stock: 12,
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
  {
    id: 9,
    name: "Lido Linen Waistcoat",
    category: "Women",
    color: "Ivory",
    price: 14800,
    type: "Tailoring",
    sizes: womenswear,
    stock: 12,
    description:
      "A close-fitting linen waistcoat with a deep V front and tonal buttons. Wear it alone with the matching Marina trousers.",
    material: "Washed linen with a cotton lining. Dry clean.",
  },
  {
    id: 10,
    name: "Isola Raffia Tote",
    category: "Accessories",
    color: "Natural",
    price: 18500,
    type: "Bags",
    sizes: single,
    stock: 7,
    description:
      "A roomy basket with a flared rim and slender leather handles. Made for a towel, a paperback and a change of shoes.",
    material: "Woven raffia with leather trim. Wipe gently and keep dry.",
  },
  {
    id: 11,
    name: "Riva Knit Polo",
    category: "Men",
    color: "Ecru",
    price: 12600,
    type: "Knitwear",
    sizes: menswear,
    stock: 18,
    description:
      "An open collar and airy cotton stitch let the breeze through. The ribbed hem sits at the waistband.",
    material: "Cotton knit. Hand wash cold and dry flat.",
  },
  {
    id: 12,
    name: "Ora Satin Slip Dress",
    category: "Women",
    color: "Espresso",
    price: 28200,
    type: "Dresses",
    sizes: womenswear,
    stock: 5,
    description:
      "A bias-cut evening dress with fine straps and a softly draped neckline. The satin moves with every step.",
    material: "Silk satin. Dry clean only.",
  },
  {
    id: 13,
    name: "Porto Penny Loafers",
    category: "Accessories",
    color: "Mocha",
    price: 24600,
    type: "Shoes",
    sizes: ["EU 40", "EU 41", "EU 42", "EU 43", "EU 44", "EU 45"],
    stock: 13,
    description:
      "A slim penny strap crosses a softly rounded toe. Supple brown suede gives this low-profile loafer an easy fit.",
    material: "Suede upper and leather lining. Use a soft suede brush.",
  },
  {
    id: 14,
    name: "Savio Linen Blazer",
    category: "Men",
    color: "Sand",
    price: 35600,
    type: "Tailoring",
    sizes: menswear,
    stock: 9,
    description:
      "A single-breasted jacket with soft shoulders and an easy drape. Lightly lined for warm evenings.",
    material: "Linen with a viscose half lining. Dry clean.",
  },
  {
    id: 15,
    name: "Fiamma Column Gown",
    category: "Women",
    color: "Vermilion",
    price: 39800,
    type: "Dresses",
    sizes: womenswear,
    stock: 4,
    description:
      "A sculpted strapless neckline gives way to a long skirt in vivid red. Soft gathers shape the waist.",
    material: "Silk crêpe. Specialist dry clean only.",
  },
  {
    id: 16,
    name: "Onda Sculpted Cuff",
    category: "Accessories",
    color: "Gold",
    price: 11900,
    type: "Jewellery",
    sizes: single,
    stock: 9,
    description:
      "The undulating edge of this open cuff catches the light as the wrist turns. Wear it alone or beside a fine chain.",
    material: "Gold-plated brass. Wipe dry with a soft cloth after wearing.",
  },
  {
    id: 17,
    name: "Mare Striped Shirt",
    category: "Men",
    color: "Sky blue",
    price: 10900,
    type: "Shirts",
    sizes: menswear,
    stock: 16,
    description:
      "A roomy cotton poplin shirt with a relaxed collar and long cuffs. Fine blue stripes run the length of the shirt.",
    material: "Cotton poplin. Machine wash at 30°C with similar colours.",
  },
  {
    id: 18,
    name: "Marina Linen Trousers",
    category: "Women",
    color: "Ivory",
    price: 17600,
    type: "Trousers",
    sizes: womenswear,
    stock: 13,
    description:
      "Pressed pleats open into a full, wide leg. A high waistband pairs with the cropped line of the Lido waistcoat.",
    material: "Linen. Wash cold on a gentle cycle and hang to dry.",
  },
  {
    id: 19,
    name: "Sera Slingback Sandals",
    category: "Accessories",
    color: "Black",
    price: 19800,
    type: "Shoes",
    sizes: ["EU 35", "EU 36", "EU 37", "EU 38", "EU 39", "EU 40"],
    stock: 8,
    description:
      "Fine straps frame the foot above a low kitten heel. The slim slingback keeps the silhouette light.",
    material: "Calf leather with a leather footbed. Wipe with a dry cloth.",
  },
  {
    id: 20,
    name: "Notte Merino Crew",
    category: "Men",
    color: "Midnight",
    price: 15900,
    type: "Knitwear",
    sizes: menswear,
    stock: 12,
    description:
      "A fine-gauge merino sweater with narrow ribbing around the neck, cuffs and hem. Light enough to layer under tailoring.",
    material: "Merino wool. Hand wash in cold water and dry flat.",
  },
  {
    id: 21,
    name: "Brera Leather Belt",
    category: "Accessories",
    color: "Cognac",
    price: 9600,
    type: "Belts",
    sizes: ["75 cm", "80 cm", "85 cm", "90 cm", "95 cm", "100 cm"],
    stock: 11,
    description:
      "A simple leather belt with a polished rectangular buckle. Choose the length measured from the buckle to the centre hole.",
    material: "Smooth leather and brass. Wipe clean and store loosely rolled.",
  },
  {
    id: 22,
    name: "Duna Silk Halter",
    category: "Women",
    color: "Black",
    price: 16500,
    type: "Tops",
    sizes: womenswear,
    stock: 10,
    description:
      "A silk halter with an open back and a soft sheen. Pair with wide-leg trousers for evening.",
    material: "Silk satin. Dry clean only.",
  },
  {
    id: 23,
    name: "Olivo Camp Shirt",
    category: "Men",
    color: "Olive",
    price: 11500,
    type: "Shirts",
    sizes: menswear,
    stock: 13,
    description:
      "A short-sleeved shirt with a flat camp collar and a straight hem, cut to wear untucked.",
    material: "Linen. Gentle cold wash and air dry.",
  },
  {
    id: 24,
    name: "Torino Pleated Trousers",
    category: "Men",
    color: "Charcoal",
    price: 18900,
    type: "Trousers",
    sizes: menswear,
    stock: 10,
    description:
      "Front pleats add room through the thigh before falling into a long clean line. A high rise keeps the waistband in view.",
    material: "Wool blend. Dry clean and press at low heat.",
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
