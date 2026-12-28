import React, { useState, useRef } from "react";
import { Plus, ChevronDown } from "lucide-react";

export const campaigns = [
  {
    image: "riviera",
    title: "La",
    accent: "Riviera",
    label: "Resort 2027",
    action: "Discover the collection",
    category: "All",
    look: [4, 5, 2],
    alt: "Ivory silk and gold earrings in the evening sun on the Italian coast",
  },
  {
    image: "coast",
    title: "Costa",
    accent: "Bruna",
    label: "Menswear",
    action: "Discover menswear",
    category: "Men",
    look: [3],
    alt: "The Como suede blouson at the water’s edge",
  },
  {
    image: "cove",
    title: "La",
    accent: "Lune",
    label: "Accessories",
    action: "Discover accessories",
    category: "Accessories",
    look: [2],
    alt: "The black leather Lune shoulder bag against a rocky shore",
  },
];

export function FineArrow({ left = false }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 38 16"
      width="38"
      height="16"
      fill="none"
      stroke="currentColor"
      className={left ? "left" : ""}
    >
      <path d="M0 8H36.5M29 1l7.5 7-7.5 7" />
    </svg>
  );
}

export function Campaign({ shop, showLook }) {
  const [index, setIndex] = useState(0);
  const start = useRef(null);
  const current = campaigns[index];
  const step = (by) =>
    setIndex((i) => (i + by + campaigns.length) % campaigns.length);
  return (
    <section
      aria-label="Seasonal campaigns"
      aria-roledescription="carousel"
      className="campaign"
      onTouchStart={(e) => {
        start.current = e.touches[0];
      }}
      onTouchEnd={(e) => {
        if (!start.current) return;
        const delta = e.changedTouches[0].clientX - start.current.clientX;
        const vertical = e.changedTouches[0].clientY - start.current.clientY;
        if (Math.abs(delta) > 65 && Math.abs(vertical) < Math.abs(delta))
          step(delta < 0 ? 1 : -1);
        start.current = null;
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
      <div aria-live="polite" className="story">
        <div key={current.image}>
          <div className="season">{current.label}</div>
          <h1>
            <i>{current.title}</i> {current.accent}
          </h1>
        </div>
        <button className="line-link" onClick={() => shop(current.category)}>
          {current.action}
        </button>
      </div>
      <div className="controls">
        <button aria-label="Previous campaign" onClick={() => step(-1)}>
          <FineArrow left />
        </button>
        <div className="progress">
          <span>0{index + 1}</span>
          <div>
            <span style={{ transform: "translateX(" + index * 100 + "%)" }} />
          </div>
          03
        </div>
        <button aria-label="Next campaign" onClick={() => step(1)}>
          <FineArrow />
        </button>
      </div>
      <button
        className="down"
        aria-label="Scroll to new arrivals"
        onClick={() => shop("New In")}
      >
        <ChevronDown size={24} />
      </button>
      <button className="look" onClick={() => showLook(current)}>
        {index === 0 ? "Shop the look" : "Shop the piece"}
        <span>
          <Plus size={20} />
        </span>
      </button>
    </section>
  );
}
