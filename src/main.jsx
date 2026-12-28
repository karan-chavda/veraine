import React, { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Search,
  Heart,
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  Plus,
  Minus,
  X,
  Menu,
  Check,
  ArrowUp,
  ChevronDown,
} from "lucide-react";
import "@fontsource-variable/dm-sans/wght.css";
import "@fontsource/bodoni-moda/latin-500.css";
import "@fontsource/cormorant-garamond/latin-400.css";
import "@fontsource/cormorant-garamond/latin-400-italic.css";
import "./style.css";

const categories = ["New In", "Women", "Men", "Accessories"];
const campaigns = [
  {
    image: "autumn",
    title: "The Autumn",
    accent: "Edit",
    action: "Shop collection",
    category: "All",
    look: [1, 8, 5],
    alt: "Oxblood leather trench styled with black sunglasses and gold earrings",
  },
  {
    image: "como",
    title: "Soft",
    accent: "Structure",
    action: "Shop men",
    category: "Men",
    look: [3],
    alt: "Espresso suede blouson in golden light",
  },
  {
    image: "lune",
    title: "The Lune",
    accent: "Bag",
    action: "Shop accessories",
    category: "Accessories",
    look: [2],
    alt: "The Lune shoulder bag in black leather",
  },
];
const money = (value) => "₹" + value.toLocaleString("en-IN");
const photo = (p) => "/images/" + p.id + ".webp";
const lineKey = (item) => item.id + "-" + item.size;

function useSavedList(key) {
  const [list, set] = useState(() => {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return Array.isArray(value) ? value.filter(Boolean) : [];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(list));
    } catch {
      /* Private browsing may disable storage. */
    }
  }, [key, list]);
  return [list, set];
}

function Campaign({ shop, showLook }) {
  const [index, set] = useState(0);
  const start = useRef(null);
  const current = campaigns[index];
  const step = (by) =>
    set((i) => (i + by + campaigns.length) % campaigns.length);
  return (
    <section
      aria-label="Seasonal campaigns"
      className="campaign"
      onTouchStart={(e) => (start.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const delta = e.changedTouches[0].clientX - start.current;
        if (Math.abs(delta) > 65) step(delta < 0 ? 1 : -1);
      }}
    >
      {campaigns.map((c, i) => (
        <img
          key={c.image}
          className={"cover " + c.image + (i === index ? " visible" : "")}
          src={"/images/" + c.image + ".webp"}
          alt={c.alt}
          aria-hidden={index !== i}
          fetchPriority={i ? "low" : "high"}
        />
      ))}
      <div className="story" aria-live="polite">
        <div className="eyebrow">Autumn / Winter 2026</div>
        <h1 key={index}>
          {current.title} <i>{current.accent}</i>
        </h1>
        <button className="cta" onClick={() => shop(current.category)}>
          {current.action}
          <ArrowRight size={19} />
        </button>
      </div>
      <div className="controls">
        <button aria-label="Previous campaign" onClick={() => step(-1)}>
          <ArrowLeft size={19} />
        </button>
        <button aria-label="Next campaign" onClick={() => step(1)}>
          <ArrowRight size={19} />
        </button>
        <div className="progress">
          0{index + 1}
          <div>
            <span style={{ transform: "translateX(" + index * 100 + "%)" }} />
          </div>
          03
        </div>
      </div>
      <button className="look" onClick={() => showLook(current.look)}>
        <span>
          <Plus size={17} />
        </span>
        {index === 0 ? "Shop the look" : "Shop the piece"}
      </button>
    </section>
  );
}

function Drawer({ title, close, back, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      el.close();
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="panel">
        <div className="bar">
          {back && (
            <button aria-label="Back" onClick={back}>
              <ArrowLeft />
            </button>
          )}
          <h2>{title}</h2>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        <div className="inside">{children}</div>
      </div>
    </dialog>
  );
}

function Detail({ p, save, add, bag }) {
  const [size, set] = useState(p.sizes.length === 1 ? p.sizes[0] : "");
  const [warn, setWarn] = useState(false);
  const full = bag.some(
    (item) => item.id === p.id && item.size === size && item.quantity >= 9,
  );
  return (
    <>
      <div className="portrait">
        <img src={photo(p)} alt={p.name} />
        {save(p)}
      </div>
      <div className="pair product-title">
        <h3>{p.name}</h3>
        <span>{money(p.price)}</span>
      </div>
      <div className="muted">{p.color}</div>
      <p>{p.description}</p>
      {p.sizes.length > 1 ? (
        <>
          <div className="eyebrow">Select size</div>
          <div className="sizes">
            {p.sizes.map((s) => (
              <button
                key={s}
                aria-pressed={s === size}
                onClick={() => {
                  set(s);
                  setWarn(false);
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </>
      ) : (
        <p>One size</p>
      )}
      {warn && <p role="alert">Choose a size to continue.</p>}
      <button
        className="cta dark"
        disabled={full}
        onClick={() => (size ? add(p, size) : setWarn(true))}
      >
        {full ? "Bag limit reached" : "Add to bag"}
        <ShoppingBag size={18} />
      </button>
      <details>
        <summary>
          Materials &amp; care <Plus size={17} />
        </summary>
        <p>{p.material}</p>
      </details>
    </>
  );
}

function App() {
  const [products, setProducts] = useState([]);
  const [failure, setFailure] = useState(false);
  const [retry, setRetry] = useState(0);
  const [category, setCategory] = useState("New In");
  const [sort, setSort] = useState("");
  const [screen, setScreen] = useState("");
  const [previous, setPrevious] = useState("");
  const [look, setLook] = useState([]);
  const [selected, select] = useState(null);
  const [search, setSearch] = useState("");
  const [saved, setSaved] = useSavedList("veraine-favourites");
  const [cart, setCart] = useSavedList("veraine-bag");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState(0);
  const catalog = useRef();
  const searchBox = useRef();

  useEffect(() => {
    const controller = new AbortController();
    setFailure(false);
    fetch("/api/products", { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw Error();
        const data = await res.json();
        if (!Array.isArray(data.products) || !data.products.length)
          throw Error();
        setProducts(data.products);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailure(true);
      });
    return () => controller.abort();
  }, [retry]);
  useEffect(() => {
    if (screen === "Search") searchBox.current?.focus();
  }, [screen]);

  const find = (id) => products.find((p) => p.id === id);
  const bag = cart.filter(
    (item) =>
      find(item.id)?.sizes.includes(item.size) &&
      Number.isInteger(item.quantity) &&
      item.quantity > 0 &&
      item.quantity <= 9,
  );
  const count = bag.reduce((n, item) => n + item.quantity, 0);
  const total = bag.reduce(
    (sum, item) => sum + item.quantity * find(item.id).price,
    0,
  );
  const filtered = products.filter(
    (p, i) =>
      category === "All" ||
      (category === "New In" ? i < 4 : p.category === category),
  );
  if (sort)
    filtered.sort((a, b) =>
      sort === "low" ? a.price - b.price : b.price - a.price,
    );
  const results = products.filter((p) =>
    [p.name, p.category, p.color, p.material]
      .join(" ")
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );
  const close = () => {
    if (!pending) {
      setScreen("");
      setError("");
    }
  };
  function shop(value) {
    setCategory(value);
    setSort("");
    close();
    requestAnimationFrame(() =>
      catalog.current.scrollIntoView({ behavior: "smooth" }),
    );
  }
  function detail(p) {
    setPrevious(screen);
    select(p);
    setScreen("Product details");
  }
  function update(item, quantity) {
    setCart(
      bag
        .map((row) =>
          lineKey(row) === lineKey(item) ? { ...row, quantity } : row,
        )
        .filter((row) => row.quantity > 0),
    );
    setError("");
  }
  function add(p, size) {
    const existing = bag.find((item) => item.id === p.id && size === item.size);
    if (existing) update(existing, existing.quantity + 1);
    else setCart([...bag, { id: p.id, size, quantity: 1 }]);
    setScreen("Shopping bag");
  }
  async function checkout() {
    setError("");
    setPending(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: bag }),
        signal: AbortSignal.timeout(12000),
      });
      const data = await res.json();
      if (!res.ok || data.total !== total || data.demo !== true) throw Error();
      setReceipt(data.total);
      setCart([]);
      setScreen("Confirmation");
    } catch {
      setError(
        "Could not verify your bag. Please go back, check your items and try again.",
      );
    } finally {
      setPending(false);
    }
  }
  function heart(p) {
    const active = saved.includes(p.id);
    return (
      <button
        className="heart"
        aria-pressed={active}
        aria-label={
          (active ? "Remove from" : "Add to") + " wishlist, " + p.name
        }
        onClick={() =>
          setSaved(
            active ? saved.filter((id) => p.id !== id) : [...saved, p.id],
          )
        }
      >
        <Heart size={20} fill={active ? "currentColor" : "none"} />
      </button>
    );
  }
  function list(items) {
    return items.map((p) => (
      <div className="row" key={p.id}>
        <button className="entry" onClick={() => detail(p)}>
          <img src={photo(p)} alt="" />
          <span>
            {p.name}
            <small>{p.color}</small>
            {money(p.price)}
          </span>
        </button>
        {heart(p)}
      </div>
    ));
  }
  const loading =
    !products.length &&
    (failure ? (
      <div role="alert">
        The collection could not load.{" "}
        <button className="underline" onClick={() => setRetry((n) => n + 1)}>
          Try again
        </button>
      </div>
    ) : (
      <p role="status">Loading collection…</p>
    ));
  const empty = (message) => (
    <div className="empty">
      <h3>{message}</h3>
      <button className="cta dark" onClick={() => shop("All")}>
        Explore collection <ArrowRight size={18} />
      </button>
    </div>
  );
  const nav = categories.map((c) => (
    <button key={c} onClick={() => shop(c)}>
      {c}
    </button>
  ));
  const isBag = screen === "Shopping bag";
  const back =
    screen === "Product details"
      ? previous
      : screen === "Checkout"
        ? "Shopping bag"
        : "";
  const openSearch = () => {
    setSearch("");
    setScreen("Search");
  };
  return (
    <>
      <header>
        <nav>{nav}</nav>
        <div className="mobile">
          <button aria-label="Menu" onClick={() => setScreen("Menu")}>
            <Menu />
          </button>
          <button aria-label="Search" onClick={openSearch}>
            <Search />
          </button>
        </div>
        <a href="#" className="wordmark" onClick={() => setCategory("New In")}>
          VÉRAINE
        </a>
        <div className="tools">
          <button className="desktop" aria-label="Search" onClick={openSearch}>
            <Search />
          </button>
          <button
            className="wishlist"
            aria-label="Wishlist"
            onClick={() => setScreen("Wishlist")}
          >
            <Heart />
            {saved.length > 0 && <b />}
          </button>
          <button
            aria-label={"Shopping bag, " + count + " items"}
            onClick={() => setScreen("Shopping bag")}
          >
            <ShoppingBag /> <span>({count})</span>
          </button>
        </div>
      </header>
      <main>
        <Campaign
          shop={shop}
          showLook={(ids) => {
            setLook(ids);
            setScreen("Shop the look");
          }}
        />
        <section className="catalog" ref={catalog}>
          <div className="pair heading">
            <h2>
              {category === "New In"
                ? "New Arrivals"
                : category === "All"
                  ? "The Collection"
                  : category}
            </h2>
            {category === "New In" ? (
              <button className="link" onClick={() => shop("All")}>
                View all <ArrowRight size={18} />
              </button>
            ) : (
              <label className="sort">
                <select
                  aria-label="Sort by"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                >
                  <option value="">Featured</option>
                  <option value="low">Price low to high</option>
                  <option value="high">Price high to low</option>
                </select>
                <ChevronDown size={15} />
              </label>
            )}
          </div>
          {category !== "New In" && (
            <div className="filters">
              {["All", ...categories.slice(1)].map((c) => (
                <button
                  key={c}
                  aria-pressed={category === c}
                  onClick={() => setCategory(c)}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
          {loading || (
            <div className="grid">
              {filtered.map((p) => (
                <article key={p.id}>
                  <button className="product" onClick={() => detail(p)}>
                    <div className="frame">
                      <img src={photo(p)} alt="" loading="lazy" />
                      <span className="quick">
                        Quick view <Plus size={15} />
                      </span>
                    </div>
                    <div className="pair">
                      <span>{p.name}</span>
                      <span>{money(p.price)}</span>
                    </div>
                    <small>{p.color}</small>
                  </button>
                  {heart(p)}
                </article>
              ))}
            </div>
          )}
        </section>
        <section className="feature">
          <img
            src="/images/lune.webp"
            alt="Lune bag on a marble plinth"
            loading="lazy"
          />
          <div>
            <div className="eyebrow">Accessories</div>
            <h2>
              The Lune <i>Bag</i>
            </h2>
            <button
              className="link"
              onClick={() => (find(2) ? detail(find(2)) : shop("Accessories"))}
            >
              Discover the piece <ArrowRight size={19} />
            </button>
          </div>
        </section>
      </main>
      <footer>
        <a href="#" className="wordmark">
          VÉRAINE
        </a>
        <nav>{nav}</nav>
        <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          Back to top <ArrowUp size={16} />
        </button>
        <div className="pair fine">
          <span>© 2026 VÉRAINE</span>
          <span>Concept store · Demo checkout only</span>
          <span>India / INR ₹</span>
        </div>
      </footer>

      {screen && (
        <Drawer
          key={screen}
          title={screen + (isBag ? " (" + count + ")" : "")}
          close={close}
          back={
            back && !pending
              ? () => {
                  setError("");
                  setScreen(back);
                }
              : null
          }
        >
          {screen === "Menu" ? (
            <div className="menu">{nav}</div>
          ) : (
            loading || (
              <>
                {screen === "Search" && (
                  <>
                    <label className="search">
                      <Search size={20} />
                      <input
                        ref={searchBox}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search pieces, colours and materials"
                        aria-label="Search collection"
                      />
                      {search && (
                        <button
                          aria-label="Clear"
                          onClick={() => {
                            setSearch("");
                            searchBox.current.focus();
                          }}
                        >
                          <X size={17} />
                        </button>
                      )}
                    </label>
                    <div className="eyebrow">
                      {search
                        ? results.length + " results"
                        : "Explore the collection"}
                    </div>
                    {results.length ? (
                      list(results)
                    ) : (
                      <p>No matches. Try “leather” or “gold”.</p>
                    )}
                  </>
                )}
                {screen === "Wishlist" &&
                  (saved.some(find)
                    ? list(saved.map(find).filter(Boolean))
                    : empty("Your wishlist is empty."))}
                {screen === "Shop the look" &&
                  list(look.map(find).filter(Boolean))}
                {screen === "Product details" && (
                  <Detail p={selected} save={heart} add={add} bag={bag} />
                )}
                {(isBag || screen === "Checkout") &&
                  (bag.length ? (
                    <>
                      {bag.map((item) => {
                        const p = find(item.id);
                        return (
                          <div className="row cart" key={lineKey(item)}>
                            <img src={photo(p)} alt={p.name} />
                            <div>
                              <div className="pair">
                                <span>{p.name}</span>
                                <span>{money(p.price * item.quantity)}</span>
                              </div>
                              <small>
                                {p.color} / {item.size}
                              </small>
                              {isBag ? (
                                <div className="pair">
                                  <div className="quantity">
                                    <button
                                      aria-label="Decrease quantity"
                                      disabled={item.quantity === 1}
                                      onClick={() =>
                                        update(item, item.quantity - 1)
                                      }
                                    >
                                      <Minus size={14} />
                                    </button>
                                    {item.quantity}
                                    <button
                                      aria-label="Increase quantity"
                                      disabled={item.quantity >= 9}
                                      onClick={() =>
                                        update(item, item.quantity + 1)
                                      }
                                    >
                                      <Plus size={14} />
                                    </button>
                                  </div>
                                  <button
                                    className="underline"
                                    onClick={() => update(item, 0)}
                                  >
                                    Remove
                                  </button>
                                </div>
                              ) : (
                                <small>Qty {item.quantity}</small>
                              )}
                            </div>
                          </div>
                        );
                      })}
                      <div className="summary">
                        <div className="pair">
                          <h3>Total</h3>
                          <span>{money(total)}</span>
                        </div>
                        <p>
                          Demo checkout only. No payment will be taken and no
                          items will be shipped.
                        </p>
                        {error && <p role="alert">{error}</p>}
                        <button
                          className="cta dark"
                          disabled={pending}
                          onClick={
                            isBag ? () => setScreen("Checkout") : checkout
                          }
                        >
                          {isBag
                            ? "Checkout"
                            : pending
                              ? "Verifying…"
                              : "Complete demo checkout"}
                          <ArrowRight size={17} />
                        </button>
                        {isBag && (
                          <button
                            className="underline continue"
                            onClick={close}
                          >
                            Continue shopping
                          </button>
                        )}
                      </div>
                    </>
                  ) : (
                    empty("Your bag is empty.")
                  ))}
                {screen === "Confirmation" && (
                  <div className="empty">
                    <Check />
                    <h3>Demo checkout complete</h3>
                    <p>
                      We verified your total of {money(receipt)}. No order was
                      placed or payment taken.
                    </p>
                    <button className="cta dark" onClick={() => shop("All")}>
                      Return to collection
                    </button>
                  </div>
                )}
              </>
            )
          )}
        </Drawer>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
