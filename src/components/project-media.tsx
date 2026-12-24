import { useState } from "react";
import type { ProjectMedia } from "../data/projects";
import { socialPreview } from "../data/social-media";
import { asset } from "./portfolio-controls";

export function MediaTile({ item }: { item: ProjectMedia }) {
  const link = socialPreview(item.url);
  const src = item.image ? asset(item.image) : link?.image;
  const [failed, setFailed] = useState("");
  const label = item.alt || link?.name || "Gambar proyek";
  const picture =
    src && failed !== src ? (
      /* biome-ignore lint/a11y/noNoninteractiveElementInteractions: onError keeps the external link usable if the provider blocks its thumbnail. */
      <img
        alt={label}
        decoding="async"
        height={item.portrait ? 640 : 440}
        loading="lazy"
        onError={() => setFailed(src)}
        referrerPolicy="no-referrer"
        src={src}
        width={item.portrait ? 360 : 352}
      />
    ) : (
      <span className="media-unavailable">
        {link ? `Buka di ${link.name} ↗` : "Gambar tidak tersedia"}
      </span>
    );
  if (!link) {
    return <div className="media-tile">{picture}</div>;
  }
  return (
    <a className="media-tile" href={link.href} rel="noreferrer" target="_blank">
      {picture}
      {src !== failed && <span className="media-platform">{link.name} ↗</span>}
    </a>
  );
}

export function Gallery({ items }: { items: ProjectMedia[] }) {
  const rows: ProjectMedia[][] = [];
  for (const item of items) {
    const row = rows.at(-1);
    if (row && !!row[0].portrait === !!item.portrait) {
      row.push(item);
    } else {
      rows.push([item]);
    }
  }
  return (
    <div className="project-gallery">
      {rows.map((row, index) => (
        <div
          className={
            row[0].portrait ? "gallery-grid portrait-grid" : "gallery-grid"
          }
          key={index}
        >
          {row.map((item, i) => (
            <MediaTile item={item} key={i} />
          ))}
        </div>
      ))}
    </div>
  );
}
