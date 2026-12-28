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
import { Campaign, FineArrow } from "./Campaign";
import { money, photo, request } from "./api";
import Studio from "./Studio";
import Account from "./Account";
import Admin from "./Admin";
import Gallery, { detailPhoto } from "./Gallery";
import { Refine } from "./Refine";
import { matches, clearFilters } from "../shared/browse";
import Resort from "./Resort";
import { UserRound, Bookmark, SlidersHorizontal } from "lucide-react";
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
      className={
        title === "Lookbook Studio"
          ? "studio-modal"
          : title === "Store admin"
            ? "admin-modal"
            : title === "Product details"
              ? "product-modal"
              : ""
      }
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

function Detail({ p, save, add, bag, styleLook }) {
  const [size, set] = useState(p.sizes.length === 1 ? p.sizes[0] : "");
  const [warn, setWarn] = useState(false);
  const missing = p.stock === 0;
  const full =
    bag.filter((i) => i.id === p.id).reduce((n, i) => n + i.quantity, 0) >=
      p.stock ||
    bag.some(
      (item) => item.id === p.id && item.size === size && item.quantity >= 9,
    );
  return (
    <>
      <Gallery product={p} save={save} />
      <div className="product-copy">
        <div className="eyebrow">{p.category}　/　Resort 2027</div>
        <div className="pair product-title">
          <h3>{p.name}</h3>
          <span>{money(p.price)}</span>
        </div>
        <div className="muted">
          {p.color}
          {p.stock > 0 && p.stock <= 5 ? " · Only " + p.stock + " left" : ""}
        </div>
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
          {missing ? "Sold out" : full ? "Bag limit reached" : "Add to bag"}
          <ShoppingBag size={18} />
        </button>
        <button
          className="account-link"
          onClick={() => styleLook({ name: p.name, ids: [p.id] })}
        >
          Style in Lookbook Studio <Bookmark size={16} />
        </button>
        <details>
          <summary>
            Materials &amp; care <Plus size={17} />
          </summary>
          <p>{p.material}</p>
        </details>
      </div>
    </>
  );
}

function App() {
  const [products, setProducts] = useState([]);
  const [failure, setFailure] = useState(false);
  const [retry, setRetry] = useState(0);
  const [filters, setFilters] = useState(clearFilters);
  const [category, setCategory] = useState(
    location.hash === "#collection" ? "All" : "New In",
  );
  const [sort, setSort] = useState("");
  const [screen, setScreen] = useState(() =>
    location.hash === "#admin"
      ? "Store admin"
      : location.hash === "#studio"
        ? "Lookbook Studio"
        : location.hash === "#account"
          ? "My account"
          : "",
  );
  const [previous, setPrevious] = useState("");
  const [look, setLook] = useState([]);
  const [selected, select] = useState(null);
  const [search, setSearch] = useState("");
  const [localSaved, setSaved] = useSavedList("veraine-favourites");
  const [user, setUser] = useState(null);
  const [loadingUser, waitUser] = useState(true);
  const [seed, setSeed] = useState(null);
  const [warning, warn] = useState("");
  const [saving, lock] = useState(false);
  const saved = user?.wishlist ?? localSaved;
  const [cart, setCart] = useSavedList("veraine-bag");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState(0);
  const catalog = useRef();
  const searchBox = useRef();
  useEffect(() => {
    const scroll = () =>
      document.documentElement.classList.toggle("past", scrollY > 40);
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    request("account")
      .then((r) => setUser(r.user))
      .catch(() => warn("Could not check your session."))
      .finally(() => waitUser(false));
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  useEffect(() => {
    if (!warning) return;
    const t = setTimeout(() => warn(""), 4000);
    return () => clearTimeout(t);
  }, [warning]);
  function studio(initial = null) {
    setSeed(initial);
    setScreen("Lookbook Studio");
  }
  function addLook(items) {
    const next = bag.map((i) => ({ ...i }));
    for (const item of items) {
      const row = next.find((i) => lineKey(i) === lineKey(item));
      if (row) row.quantity++;
      else next.push({ ...item, quantity: 1 });
      if (
        row?.quantity > 9 ||
        next
          .filter((i) => i.id === item.id)
          .reduce((n, i) => n + i.quantity, 0) > find(item.id).stock
      )
        return "Check stock and existing bag quantities.";
    }
    setCart(next);
    setScreen("Shopping bag");
  }
  async function toggleFavourite(id, active) {
    if (!user)
      return setSaved(active ? saved.filter((i) => i !== id) : [...saved, id]);
    lock(true);
    try {
      setUser((await request("account", "PATCH", { id, saved: !active })).user);
    } catch (e) {
      warn(e.message);
    } finally {
      lock(false);
    }
  }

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

  useEffect(() => {
    if (
      products.length &&
      ["#collection", "#shop-the-look"].includes(location.hash)
    )
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, [products.length]);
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
  const department = products.filter(
    (p) => category === "All" || category === p.category,
  );
  const filtered =
    category === "New In"
      ? [4, 10, 11, 5, 14, 19, 15, 17].map(find).filter(Boolean)
      : department.filter((p) => matches(p, filters));
  if (sort)
    filtered.sort((a, b) =>
      sort === "low" ? a.price - b.price : b.price - a.price,
    );
  const results = products.filter((p) => matches(p, { q: search }));
  const filterCount = Object.values(filters).filter(Boolean).length;
  const close = () => {
    if (!pending) {
      if (location.hash)
        history.replaceState(null, "", location.pathname + location.search);
      setScreen("");
      setError("");
    }
  };
  function shop(value) {
    setCategory(value);
    setFilters(clearFilters);
    setSort("");
    close();
    requestAnimationFrame(() =>
      catalog.current.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      }),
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
      const data = await request("checkout", "POST", {
        items: bag,
        save: !!user,
        total,
      });
      if (data.total !== total || !data.demo)
        throw Error("Pricing changed. Please refresh your bag.");
      if (data.user) setUser(data.user);
      setReceipt(data.total);
      setCart([]);
      setScreen("Confirmation");
    } catch (e) {
      setError(e.message);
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
        disabled={saving || loadingUser}
        onClick={() => toggleFavourite(p.id, active)}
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
        <nav>
          {nav}
          <button onClick={() => studio()}>Lookbook</button>
        </nav>
        <div className="mobile">
          <button aria-label="Menu" onClick={() => setScreen("Menu")}>
            <svg width="24" height="20" stroke="currentColor">
              <path d="M1 7H23M1 14H23" />
            </svg>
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
            aria-label="My account"
            className="identity"
            onClick={() => setScreen("My account")}
          >
            {user ? <span>{user.name[0].toUpperCase()}</span> : <UserRound />}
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
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path d="M4 7h16l1 15H3L4 7ZM8 7V5a4 4 0 0 1 8 0v2" />
            </svg>
            {count > 0 && <span className="count">{count}</span>}
          </button>
        </div>
      </header>
      <main>
        <Campaign
          shop={shop}
          showLook={(campaign) => {
            setLook(campaign);
            setScreen("Shop the look");
          }}
        />
        <section id="collection" className="catalog" ref={catalog}>
          <div className="pair heading">
            <h2>
              {category === "New In" ? (
                <>
                  New <i>Arrivals</i>
                </>
              ) : category === "All" ? (
                "The Collection"
              ) : (
                category
              )}
            </h2>
            {category === "New In" ? (
              <button className="link" onClick={() => shop("All")}>
                View all <FineArrow />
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
            <div className="catalog-tools">
              <div className="filters">
                {["All", ...categories.slice(1)].map((c) => (
                  <button
                    key={c}
                    aria-pressed={category === c}
                    onClick={() => {
                      setCategory(c);
                      setFilters(clearFilters);
                    }}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <div className="refine-tools">
                <span aria-live="polite">
                  {filtered.length} {filtered.length === 1 ? "piece" : "pieces"}
                </span>
                {filterCount > 0 && (
                  <button
                    className="underline"
                    onClick={() => setFilters(clearFilters)}
                  >
                    Clear
                  </button>
                )}
                <button onClick={() => setScreen("Filters")}>
                  <SlidersHorizontal size={16} />
                  Filters{filterCount ? " (" + filterCount + ")" : ""}
                </button>
              </div>
            </div>
          )}
          {loading || (
            <div className="grid">
              {filtered.map((p) => (
                <article key={p.id}>
                  <button className="product" onClick={() => detail(p)}>
                    <div className="frame">
                      <img src={photo(p)} alt="" loading="lazy" />
                      {detailPhoto(p) && (
                        <img
                          loading="lazy"
                          className="alternate"
                          src={detailPhoto(p)}
                          alt=""
                        />
                      )}
                      <span className="quick">
                        Quick view <Plus size={15} />
                      </span>
                    </div>
                    <div className="pair">
                      <span>{p.name}</span>
                      <span>{money(p.price)}</span>
                    </div>
                    <small>
                      {p.color}
                      {p.stock === 0 ? " · Sold out" : ""}
                    </small>
                  </button>
                  {heart(p)}
                </article>
              ))}
            </div>
          )}
        </section>
        {products.length > 0 && (
          <Resort products={products} onOpen={detail} studio={studio} />
        )}
        <section className="duo">
          {["Women", "Men"].map((name, i) => (
            <button key={name} onClick={() => shop(name)}>
              <img
                src={i ? "/images/coast.webp" : "/images/autumn.webp"}
                loading="lazy"
                alt=""
              />
              <span>
                {name} <FineArrow />
              </span>
            </button>
          ))}
        </section>
      </main>
      <footer>
        <div className="foot-nav">
          <a
            className="wordmark"
            href="#"
            onClick={() => setCategory("New In")}
          >
            VÉRAINE
          </a>
          <nav>{nav}</nav>
          <nav>
            <button
              onClick={() =>
                document
                  .getElementById("shop-the-look")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
              disabled={!products.length}
            >
              Shop the outfit
            </button>
            <button onClick={() => setScreen("My account")}>My account</button>
            <button onClick={() => studio()}>Lookbook Studio</button>
            <button onClick={() => setScreen("Store admin")}>
              Store admin
            </button>
          </nav>
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            Back to top <ArrowUp size={16} />
          </button>
        </div>
        <div className="pair fine">
          <span>© 2026 VÉRAINE</span>
          <span>Concept store · Demo checkout only</span>
          <span>India / INR ₹</span>
        </div>
      </footer>
      {warning && !screen && (
        <p className="toast" role="alert">
          {warning}
        </p>
      )}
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
            <div className="menu">
              {nav}
              <button onClick={() => studio()}>Lookbook Studio</button>
              <button onClick={() => setScreen("My account")}>
                My account
              </button>
              <button onClick={() => setScreen("Wishlist")}>Wishlist</button>
              <img src="/images/cove.webp" alt="Lune bag" />
            </div>
          ) : (
            loading || (
              <>
                {warning && <p role="alert">{warning}</p>}
                {screen === "Filters" && (
                  <Refine
                    initial={filters}
                    pieces={department}
                    apply={(choice) => {
                      setFilters(choice);
                      close();
                    }}
                  />
                )}
                {screen === "My account" &&
                  (loadingUser ? (
                    <p>Loading…</p>
                  ) : (
                    <Account
                      user={user}
                      products={products}
                      onChange={setUser}
                      open={(name) =>
                        name === "Lookbook Studio" ? studio() : setScreen(name)
                      }
                    />
                  ))}
                {screen === "Lookbook Studio" && (
                  <Studio
                    products={products}
                    initial={seed}
                    user={user}
                    addLook={addLook}
                  />
                )}
                {screen === "Store admin" && (
                  <Admin
                    products={products}
                    refresh={() => setRetry((r) => r + 1)}
                  />
                )}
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
                {screen === "Shop the look" && (
                  <>
                    <img
                      className="look-photo"
                      src={"/images/" + look.image + ".webp"}
                      alt={look.alt}
                    />
                    {list(look.look.map(find).filter(Boolean))}
                    <button
                      className="cta dark"
                      onClick={() =>
                        studio({
                          name: look.title + " " + look.accent,
                          ids: look.look,
                        })
                      }
                    >
                      Customise look <ArrowRight size={17} />
                    </button>
                  </>
                )}
                {screen === "Product details" && (
                  <Detail
                    styleLook={studio}
                    p={selected}
                    save={heart}
                    add={add}
                    bag={bag}
                  />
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
                                      disabled={
                                        item.quantity >= 9 ||
                                        bag
                                          .filter((i) => i.id === p.id)
                                          .reduce(
                                            (n, i) => n + i.quantity,
                                            0,
                                          ) >= p.stock
                                      }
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
                        {!user && (
                          <button
                            className="underline"
                            onClick={() => setScreen("My account")}
                          >
                            Sign in for order history
                          </button>
                        )}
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
                    {user && (
                      <button
                        className="underline"
                        onClick={() => setScreen("My account")}
                      >
                        View account
                      </button>
                    )}
                    <p>
                      We verified your total of {money(receipt)}. No payment was
                      taken.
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
