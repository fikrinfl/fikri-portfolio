import { useEffect, useRef, useState } from "react";
import type { ProjectMedia } from "../data/projects";

import { socialPreview } from "../data/social-media";
import { asset } from "./portfolio-controls";

function useThumbnail(endpoint?: string) {
  const [preview, setPreview] = useState({ endpoint: "", url: "" });
  useEffect(() => {
    if (!endpoint) {
      return;
    }
    const controller = new AbortController();
    fetch(endpoint, {
      signal: controller.signal,
      credentials: "omit",
      referrerPolicy: "no-referrer",
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        const url = data?.thumbnail_url;
        if (
          typeof url === "string" &&
          url.startsWith("https://") &&
          !controller.signal.aborted
        ) {
          setPreview({ endpoint, url });
        }
      })
      .catch(() => {
        // A blocked thumbnail can still be opened in the embedded player.
      });
    return () => controller.abort();
  }, [endpoint]);
  return preview.endpoint === endpoint ? preview.url : undefined;
}

export function MediaPreviewButton({
  item,
  children,
  className,
}: {
  item: ProjectMedia;
  children: React.ReactNode;
  className?: string;
}) {
  const link = socialPreview(item.url, true);
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  if (
    link?.name === "YouTube" &&
    link.embed &&
    !link.embed.endsWith("/dQbvhQWO-Rs")
  ) {
    const source = `${link.embed}?playsinline=1`;
    const portrait = new URL(link.href).pathname.startsWith("/shorts/");
    const label = item.alt || link.name;
    return (
      <>
        <button
          aria-haspopup="dialog"
          aria-label={`Preview video · ${label}`}
          className={className}
          onClick={() => {
            setOpen(true);
            dialog.current?.setAttribute("closedby", "any");
            dialog.current?.showModal();
          }}
          type="button"
        >
          {children}
          {className === "media-tile" && (
            <span aria-hidden="true" className="video-mark">
              ▶
            </span>
          )}
        </button>
        <dialog
          aria-label={label}
          className="media-preview"
          data-portrait={portrait}
          onClose={() => setOpen(false)}
          ref={dialog}
        >
          <div className="video-stage">
            {open && (
              <iframe
                allow="fullscreen; picture-in-picture"
                referrerPolicy="strict-origin-when-cross-origin"
                sandbox="allow-scripts allow-same-origin allow-presentation"
                src={source}
                title={label}
              />
            )}
          </div>
          <div className="preview-actions">
            <button
              aria-label="Close video"
              onClick={() => dialog.current?.close()}
              type="button"
            >
              ×
            </button>
            <a href={link.href} rel="noopener noreferrer" target="_blank">
              Open on {link.name} ↗
            </a>
          </div>
        </dialog>
      </>
    );
  }
  return link ? (
    <a
      aria-label={item.alt || link.name}
      className={className}
      href={link.href}
      rel="noopener noreferrer"
      target="_blank"
    >
      {children}
    </a>
  ) : (
    <div className={className}>{children}</div>
  );
}

export function MediaTile({
  item,
  onRatio,
}: {
  item: ProjectMedia;
  onRatio?: (ratio: number) => void;
}) {
  const link = socialPreview(item.url, true);
  const thumbnail = useThumbnail(item.image ? undefined : link?.endpoint);
  const src = item.image ? asset(item.image) : (link?.image ?? thumbnail);
  const [failed, setFailed] = useState("");
  const label = item.alt || link?.name || "Gambar proyek";
  const picture =
    src && failed !== src ? (
      /* biome-ignore lint/a11y/noNoninteractiveElementInteractions: onError keeps the preview button usable if the provider blocks its thumbnail. */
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
        {link ? `Pratinjau ${link.name}` : "Gambar tidak tersedia"}
      </span>
    );

  return (
    <MediaPreviewButton className="media-tile" item={item}>
      {picture}
      {link && src && src !== failed && (
        <span className="media-platform">{link.name}</span>
      )}
    </MediaPreviewButton>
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
  const ratios = items.map((item, i) => {
    if (measured[sources[i]]) {
      return measured[sources[i]];
    }
    if (item.portrait) {
      return 9 / 16;
    }
    const link = socialPreview(item.url, true);
    if (link?.name === "TikTok") {
      return 9 / 16;
    }
    if (link?.video || link?.name === "YouTube" || link?.name === "Vimeo") {
      return 16 / 9;
    }
    return 4 / 5;
  });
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
