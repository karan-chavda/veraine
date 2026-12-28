import React, { useState } from "react";
import { ChevronRight, ChevronLeft, Plus, X } from "lucide-react";

const second = {
  9: "terrace",
  10: "terrace",
  18: "terrace",
  11: "port",
  13: "port",
  24: "port",
  1: "autumn",
  2: "detail-2",
  3: "detail-3",
  4: "detail-4",
  5: "detail-5",
};
const campaign = {
  1: "autumn",
  2: "cove",
  3: "coast",
  4: "riviera",
  5: "riviera",
};
export const detailPhoto = (p) =>
  second[p.id] && "/images/" + second[p.id] + ".webp";

export default function Gallery({ product: p, save }) {
  const [index, set] = useState(0);
  const [zoom, setZoom] = useState(false);
  const photos = [
    ...new Set([p.id, second[p.id], campaign[p.id]].filter(Boolean)),
  ];
  const current = photos[index];
  const large = typeof current === "string" && !current.startsWith("detail");
  const move = (by) => set((i) => (i + by + photos.length) % photos.length);
  return (
    <div
      className={"portrait" + (zoom ? " magnified" : "")}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") move(1);
        if (e.key === "ArrowLeft") move(-1);
        if (e.key === "Escape" && zoom) {
          e.preventDefault();
          setZoom(false);
        }
      }}
    >
      <button
        className="zoom"
        aria-label={zoom ? "Zoom out" : "Zoom in"}
        onClick={() => setZoom(!zoom)}
      >
        <img
          key={current}
          className={large ? "scene " + current : ""}
          src={"/images/" + current + ".webp"}
          alt={p.name}
        />
        <span>{zoom ? <X size={18} /> : <Plus size={18} />}</span>
      </button>
      {save(p)}
      {photos.length > 1 && (
        <div className="gallery-nav">
          <button aria-label="Previous image" onClick={() => move(-1)}>
            <ChevronLeft size={17} />
          </button>
          <span aria-live="polite">
            0{index + 1} / 0{photos.length}
          </span>
          <button aria-label="Next image" onClick={() => move(1)}>
            <ChevronRight size={17} />
          </button>
        </div>
      )}
    </div>
  );
}
