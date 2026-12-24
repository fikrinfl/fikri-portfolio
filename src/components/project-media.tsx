import { useEffect, useRef, useState } from "react";
import type { ProjectMedia } from "../data/projects";
import { socialPreview } from "../data/social-media";
import { asset } from "./portfolio-controls";

export function MediaTile({
  item,
  onRatio,
}: {
  item: ProjectMedia;
  onRatio?: (ratio: number) => void;
}) {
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
        onLoad={({ currentTarget }) => {
          if (currentTarget.naturalHeight) {
            onRatio?.(currentTarget.naturalWidth / currentTarget.naturalHeight);
          }
        }}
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

// Alternate pairs and triples when space allows. Split the final four into pairs.
function makeRows(ratios: number[], width: number) {
  const rows: number[][] = [];
  let start = 0;
  while (start < ratios.length) {
    const remaining = ratios.length - start;
    const pair = ratios[start] + (ratios[start + 1] ?? 0);
    const triple = pair + (ratios[start + 2] ?? 0);
    let count = 1;
    if (remaining >= 2 && (width >= 580 || pair <= 1.85)) {
      count = 2;
    }
    if (
      remaining >= 3 &&
      remaining !== 4 &&
      width >= 790 &&
      triple <= 3.1 &&
      (remaining === 3 || rows.length % 2 === 1 || triple < 2)
    ) {
      count = 3;
    }
    const row: number[] = [];
    for (let offset = 0; offset < count; offset += 1) {
      row.push(start + offset);
    }
    rows.push(row);
    start += count;
  }
  return rows;
}

export function Gallery({ items }: { items: ProjectMedia[] }) {
  const gallery = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(1000);
  const [measured, setMeasured] = useState<Record<string, number>>({});
  useEffect(() => {
    if (!gallery.current) {
      return;
    }
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width)
    );
    observer.observe(gallery.current);
    return () => observer.disconnect();
  }, []);
  const sources = items.map((item) => item.image || item.url || "");
  const ratios = items.map(
    (item, i) => measured[sources[i]] ?? (item.portrait ? 9 / 16 : 4 / 5)
  );
  return (
    <div className="project-gallery" ref={gallery}>
      {makeRows(ratios, width).map((row) => {
        const total = row.reduce((sum, i) => sum + ratios[i], 0);
        return (
          <div className="media-line" key={row[0]}>
            {row.map((index) => {
              const source = sources[index];
              const ratio = ratios[index];
              return (
                <div
                  key={index}
                  style={{ aspectRatio: ratio, flexGrow: ratio / total }}
                >
                  <MediaTile
                    item={items[index]}
                    onRatio={(value) => {
                      if (measured[source] !== value) {
                        setMeasured((current) => ({
                          ...current,
                          [source]: value,
                        }));
                      }
                    }}
                  />
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
