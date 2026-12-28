import React, { useState } from "react";
import { ArrowRight, Eye, EyeOff, ChevronRight } from "lucide-react";
import { money, photo, request } from "./api";

function Password({ creating }) {
  const [show, set] = useState(false);
  return (
    <label className="field">
      Password
      <span>
        <input
          name="password"
          type={show ? "text" : "password"}
          autoComplete={creating ? "new-password" : "current-password"}
          required
          minLength={10}
          maxLength={128}
          placeholder={creating ? "10 characters minimum" : "Your password"}
        />
        <button
          type="button"
          aria-label={show ? "Hide password" : "Show password"}
          onClick={() => set(!show)}
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </span>
    </label>
  );
}
export default function Account({ user, onChange, open, products }) {
  const [view, setView] = useState("home");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const signup = view === "signup",
    remove = view === "delete";
  function go(to) {
    setView(to);
    setError("");
    setNotice("");
  }
  async function submit(event) {
    event.preventDefault();
    const body = new FormData(event.currentTarget);
    const action = user
      ? remove
        ? "delete"
        : view === "edit"
          ? "edit"
          : "logout"
      : signup
        ? "signup"
        : "login";
    const [path, method] = {
      login: ["session", "POST"],
      signup: ["account", "POST"],
      edit: ["account", "PATCH"],
      logout: ["session", "DELETE"],
      delete: ["account", "DELETE"],
    }[action];
    setBusy(true);
    setError("");
    try {
      const data = await request(path, method, Object.fromEntries(body));
      onChange(data.user);
      go("home");
      setNotice(
        {
          logout: "Signed out",
          delete: "Account deleted",
          edit: "Your name has been updated.",
        }[action] || "",
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="account">
      {!user ? (
        <form onSubmit={submit} key={view}>
          <img className="ribbon" src="/images/detail-4.webp" alt="" />
          <h3>{signup ? "Create an account" : "Welcome back"}</h3>
          <p>
            Keep your looks, wishlist and demo orders together across devices.
          </p>
          {signup && (
            <label className="field">
              Name
              <input
                name="name"
                autoComplete="name"
                required
                maxLength={50}
                placeholder="Your name"
              />
            </label>
          )}
          <label className="field">
            Email address
            <input
              type="email"
              name="email"
              required
              autoComplete="username"
              maxLength={254}
              placeholder="you@example.com"
            />
          </label>
          <Password creating={signup} />
          {signup && (
            <small>
              Portfolio demo. Use a unique password. Email verification and
              password recovery are unavailable.
            </small>
          )}
          <button className="cta dark" disabled={busy}>
            {busy ? "Please wait…" : signup ? "Create account" : "Sign in"}
            <ArrowRight size={17} />
          </button>
          <button
            type="button"
            className="underline continue"
            onClick={() => go(signup ? "home" : "signup")}
          >
            {signup ? "Already registered? Sign in" : "Create an account"}
          </button>
        </form>
      ) : view === "home" ? (
        <>
          <div className="eyebrow">My VÉRAINE</div>
          <h3>
            Bonjour, <i>{user.name}</i>
          </h3>
          <p>{user.email}</p>
          {["Lookbook Studio", "Wishlist", "Order history", "Edit profile"].map(
            (name, i) => (
              <button
                key={name}
                className="account-link"
                onClick={() =>
                  i < 2 ? open(name) : go(i === 2 ? "orders" : "edit")
                }
              >
                {name}
                <ChevronRight size={17} />
              </button>
            ),
          )}
          <form onSubmit={submit}>
            <button disabled={busy} className="underline continue">
              Sign out
            </button>
          </form>
        </>
      ) : (
        <>
          <button className="underline" onClick={() => go("home")}>
            Back to account
          </button>
          {view === "orders" ? (
            <>
              <h3>Demo orders</h3>
              {!user.orders.length && (
                <p>Complete a demo checkout to see your first order.</p>
              )}
              {user.orders.map((order) => (
                <div className="order" key={order.reference}>
                  <div className="pair">
                    <span>№ {order.reference}</span>
                    {money(order.total)}
                  </div>
                  <small>
                    {new Date(order.date).toLocaleDateString("en-IN")} ·{" "}
                    {order.status}
                  </small>
                  {order.items.map((item) => {
                    const p = products.find((p) => p.id === item.id);
                    return (
                      <div key={item.id + item.size}>
                        <img src={photo(p)} alt="" />
                        {p.name} · {item.size} × {item.quantity}
                      </div>
                    );
                  })}
                </div>
              ))}
            </>
          ) : (
            <form onSubmit={submit}>
              <h3>{remove ? "Delete account" : "Edit profile"}</h3>
              {remove ? (
                <>
                  <p>
                    Deleting your account permanently removes your profile,
                    wishlist and saved looks. Anonymous demo transactions remain
                    in store history.
                  </p>
                  <Password />
                </>
              ) : (
                <label className="field">
                  Name
                  <input
                    required
                    name="name"
                    defaultValue={user.name}
                    maxLength={50}
                  />
                </label>
              )}
              <button className="cta dark" disabled={busy}>
                {remove ? "Permanently delete account" : "Save changes"}
                <ArrowRight size={17} />
              </button>
              {!remove && (
                <button
                  type="button"
                  className="underline continue"
                  onClick={() => go("delete")}
                >
                  Delete account
                </button>
              )}
            </form>
          )}
        </>
      )}
      {notice && <p role="status">{notice}</p>}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
