import React, { useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { money, photo } from "./api";
import "./resort.css";

const stories = [
  {
    name: "Capri mornings",
    image: "terrace",
    alt: "Ivory linen tailoring and a woven tote on a terrace above the sea",
    points: [
      [9, 54, 35],
      [18, 39, 63],
      [10, 76, 85],
    ],
  },
  {
    name: "Porto afternoons",
    image: "port",
    alt: "Ecru knit polo, pleated trousers and brown loafers overlooking the harbour",
    points: [
      [11, 38, 32],
      [24, 44, 51],
      [13, 71, 54],
    ],
  },
];
export default function Resort({ products, onOpen, studio }) {
  const [index, select] = useState(0);
  const [active, choose] = useState(0);
  const story = stories[index];
  const pieces = story.points.map(([id]) => products.find((p) => p.id === id));
  if (pieces.some((p) => !p)) return null;
  const piece = pieces[active];
  function move(by) {
    select((index + by + stories.length) % stories.length);
    choose(0);
  }
  return (
    <section
      id="shop-the-look"
      className="resort"
      aria-labelledby="resort-title"
    >
      <div className="editorial">
        <img
          loading="lazy"
          key={story.image}
          src={"/images/" + story.image + ".webp"}
          alt={story.alt}
        />
        {story.points.map(([id, left, top], i) => (
          <button
            key={id}
            className="hotspot"
            aria-label={"Select " + pieces[i].name}
            aria-pressed={active === i}
            style={{ left: left + "%", top: top + "%" }}
            onClick={() => choose(i)}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") choose(i);
            }}
          />
        ))}
        <div className="outfit-nav">
          <button aria-label="Previous outfit" onClick={() => move(-1)}>
            <ChevronLeft size={17} />
          </button>
          <span className="eyebrow" aria-live="polite">
            0{index + 1} / 0{stories.length}
          </span>
          <button aria-label="Next outfit" onClick={() => move(1)}>
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
      <div className="styling">
        <div className="eyebrow">{story.name}</div>
        <h2 id="resort-title">
          Shop the <i>look</i>
        </h2>
        <button
          className="spotlight"
          aria-live="polite"
          onClick={() => onOpen(piece)}
        >
          <img src={photo(piece)} loading="lazy" key={piece.id} alt="" />
          <span>
            {piece.name}
            <small>
              {money(piece.price)}
              {piece.stock === 0 ? " · Sold out" : ""}
            </small>
          </span>
          <span className="line-link">
            View piece <ArrowRight size={17} />
          </span>
        </button>
        <button
          className="underline"
          onClick={() =>
            studio({ name: story.name, ids: pieces.map((p) => p.id) })
          }
        >
          Customise in Lookbook Studio
        </button>
      </div>
    </section>
  );
}
