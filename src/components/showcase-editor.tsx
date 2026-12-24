import { useEffect, useRef, useState } from "react";
import type { ProjectForm } from "../data/project-form";
import type { ProjectMedia } from "../data/projects";
import { socialPreview } from "../data/social-media";
import { coverFormats, imageFormats, stageFiles } from "../data/uploads";
import { MediaPreviewButton, MediaTile } from "./project-media";
import { Artwork } from "./projects";

const extension = /\.[^.]+$/u;
interface Props {
  form: ProjectForm;
  patch: (changes: Partial<ProjectForm>) => void;
}

function Upload({
  label,
  cover = false,
  multiple = false,
  onFiles,
}: {
  label: string;
  cover?: boolean;
  multiple?: boolean;
  onFiles: (urls: string[], files: File[]) => void;
}) {
  const [error, setError] = useState("");
  return (
    <div className="upload-control">
      <label className="admin-secondary">
        {label}
        <input
          accept={cover ? coverFormats : imageFormats}
          className="sr-only"
          multiple={multiple}
          onChange={(event) => {
            const files = Array.from(event.currentTarget.files ?? []);
            event.currentTarget.value = "";
            if (!files.length) {
              return;
            }
            try {
              onFiles(stageFiles(files, cover), files);
              setError("");
            } catch (cause) {
              setError(
                cause instanceof Error ? cause.message : "Unggahan gagal."
              );
            }
          }}
          type="file"
        />
      </label>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

export function CoverEditor({ form, patch }: Props) {
  return (
    <div className="form-span cover-editor">
      <Artwork key={form.image} project={{ ...form, tags: [] }} />
      <div>
        <h4>Thumbnail Showcase Karya</h4>
        <p>Gambar atau video MP4 / WebM hingga 25 MB.</p>
        <div className="admin-actions">
          <Upload
            cover
            label={form.image ? "Ganti thumbnail" : "Unggah thumbnail"}
            onFiles={([image], [file]) =>
              patch({ image, video: file.type.startsWith("video/") })
            }
          />
          {form.image && (
            <button
              className="admin-delete"
              onClick={() => patch({ image: "", video: false })}
              type="button"
            >
              Hapus
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function reorder<T>(items: T[], from: number, to: number) {
  const copy = items.slice();
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

function RowActions<T>({
  items,
  index,
  update,
  name,
}: {
  items: T[];
  index: number;
  update: (next: T[]) => void;
  name: string;
}) {
  return (
    <div className="row-actions">
      <button
        aria-label={`Naikkan ${name} ${index + 1}`}
        className="admin-secondary"
        disabled={!index}
        onClick={() => update(reorder(items, index, index - 1))}
        type="button"
      >
        ↑
      </button>
      <button
        aria-label={`Turunkan ${name} ${index + 1}`}
        className="admin-secondary"
        disabled={index === items.length - 1}
        onClick={() => update(reorder(items, index, index + 1))}
        type="button"
      >
        ↓
      </button>
      <button
        aria-label={`Hapus ${name} ${index + 1}`}
        className="admin-delete"
        onClick={() => update(items.filter((_, i) => i !== index))}
        type="button"
      >
        ×
      </button>
    </div>
  );
}

export function useRowDrag(
  count: number,
  move: (from: number, to: number) => void,
  disabled = false
) {
  const list = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const [draggingIndex, setDraggingIndex] = useState(-1);
  const centers = useRef<number[]>([]);
  const start = useRef(0);
  const distance = useRef(0);
  const rows = useRef<HTMLElement[]>([]);

  function stop() {
    cancelAnimationFrame(frame.current);
    for (const row of rows.current) {
      row.style.removeProperty("translate");
    }
    rows.current = [];
    setDraggingIndex(-1);
  }

  useEffect(() => {
    const cancel = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        stop();
      }
    };
    window.addEventListener("keydown", cancel);
    return () => {
      window.removeEventListener("keydown", cancel);
      cancelAnimationFrame(frame.current);
    };
  }, []);

  function target(y: number, from: number) {
    const center = centers.current[from] + y + window.scrollY - start.current;
    let nearest = from;
    for (const [index, position] of centers.current.entries()) {
      if (
        Math.abs(center - position) <
        Math.abs(center - centers.current[nearest])
      ) {
        nearest = index;
      }
    }
    return nearest;
  }

  function track(y: number, from: number) {
    cancelAnimationFrame(frame.current);
    const to = target(y, from);
    for (const [index, row] of rows.current.entries()) {
      let shift = 0;
      if (from < index && index <= to) {
        shift = -distance.current;
      }
      if (to <= index && index < from) {
        shift = distance.current;
      }
      if (index === from) {
        shift = y + window.scrollY - start.current;
      }
      row.style.translate = `0 ${shift}px`;
    }
    let step = 0;
    if (y < 64) {
      step = -12;
    }
    if (y > window.innerHeight - 100) {
      step = 12;
    }
    if (step) {
      frame.current = requestAnimationFrame(() => {
        const before = window.scrollY;
        window.scrollBy({ top: step, behavior: "instant" });
        if (window.scrollY !== before) {
          track(y, from);
        }
      });
    }
  }

  function handle(index: number) {
    return {
      onPointerDown(event: React.PointerEvent<HTMLSpanElement>) {
        if (!event.isPrimary || event.button !== 0 || disabled || count < 2) {
          return;
        }
        event.currentTarget.setPointerCapture(event.pointerId);
        rows.current = Array.from(
          list.current?.querySelectorAll<HTMLElement>("[data-dragging]") ?? []
        );
        centers.current = rows.current.map((row) => {
          const bounds = row.getBoundingClientRect();
          return bounds.top + window.scrollY + bounds.height / 2;
        });
        distance.current =
          rows.current[index].offsetHeight +
          (Number.parseFloat(
            getComputedStyle(list.current as HTMLElement).rowGap
          ) || 0);
        start.current = event.clientY + window.scrollY;
        setDraggingIndex(index);
      },
      onPointerMove(event: React.PointerEvent<HTMLSpanElement>) {
        if (
          draggingIndex === index &&
          event.currentTarget.hasPointerCapture(event.pointerId)
        ) {
          track(event.clientY, index);
        }
      },
      onPointerUp(event: React.PointerEvent<HTMLSpanElement>) {
        if (
          !(
            draggingIndex === index &&
            event.currentTarget.hasPointerCapture(event.pointerId)
          )
        ) {
          return;
        }
        const to = target(event.clientY, index);
        stop();
        if (to !== index) {
          move(index, to);
        }
      },
      onLostPointerCapture: stop,
      onPointerCancel: stop,
    };
  }
  return { list, draggingIndex, handle };
}

export function DetailEditor({ form, patch }: Props) {
  const { list, draggingIndex, handle } = useRowDrag(
    form.media.length,
    (from, to) => patch({ media: reorder(form.media, from, to) })
  );
  const [link, setLink] = useState("");
  const [error, setError] = useState("");
  const addLink = () => {
    const preview = socialPreview(link, true);
    if (!preview) {
      setError(
        "Masukkan tautan media yang valid, misalnya tautan Google Drive atau Vimeo."
      );
      return;
    }
    patch({ media: [{ url: preview.href }, ...form.media] });
    setLink("");
    setError("");
  };
  const changeItem = (index: number, values: Partial<ProjectMedia>) =>
    patch({
      media: form.media.map((item, i) =>
        i === index ? { ...item, ...values } : item
      ),
    });
  return (
    <>
      <label>
        Project Type
        <input
          onChange={(e) => patch({ projectType: e.target.value })}
          required
          value={form.projectType}
        />
      </label>
      <label>
        Work Under
        <input
          onChange={(e) => patch({ workUnder: e.target.value })}
          placeholder="Studio atau klien"
          value={form.workUnder}
        />
      </label>
      <div className="form-span project-link-editor">
        <h4>Scope of Work</h4>
        {form.scope.map((line, index) => (
          <div className="scope-row" key={index}>
            <span>({String(index + 1).padStart(2, "0")})</span>
            <input
              aria-label={`Scope of Work ${index + 1}`}
              onChange={(e) =>
                patch({
                  scope: form.scope.map((v, i) =>
                    index === i ? e.target.value : v
                  ),
                })
              }
              value={line}
            />
            <RowActions
              index={index}
              items={form.scope}
              name="pekerjaan"
              update={(scope) => patch({ scope })}
            />
          </div>
        ))}
        <button
          className="admin-secondary"
          onClick={() => patch({ scope: [...form.scope, ""] })}
          type="button"
        >
          + Tambah pekerjaan
        </button>
      </div>
      <div className="form-span project-link-editor insert-media" ref={list}>
        <h4>Galeri modal ({form.media.length})</h4>
        {form.media.length > 1 && (
          <span className="content-field-hint">
            Seret pegangan di kiri media untuk mengatur urutan.
          </span>
        )}
        <div className="admin-actions">
          <Upload
            label="+ Unggah gambar"
            multiple
            onFiles={(urls, files) =>
              patch({
                media: [
                  ...urls.map((image, i) => ({
                    image,
                    alt: files[i].name.replace(extension, ""),
                  })),
                  ...form.media,
                ],
              })
            }
          />
          <span>Maksimal 25 MB per gambar</span>
        </div>
        <span className="content-field-hint">
          YouTube, Instagram, Google Drive, TikTok, Vimeo, X, atau tautan media
          lainnya. Gunakan tautan publik dan pilih Atur thumbnail jika gambar
          tidak muncul.
        </span>
        <div className="link-row">
          <input
            aria-label="Tautan media"
            onChange={(e) => setLink(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addLink();
              }
            }}
            placeholder="Tempel tautan media"
            type="url"
            value={link}
          />
          <button
            className="admin-secondary"
            disabled={!link.trim()}
            onClick={addLink}
            type="button"
          >
            + Sisipkan
          </button>
        </div>
        {error && <span role="alert">{error}</span>}
        {form.media.map((item, index) => (
          <div
            className="media-row"
            data-dragging={draggingIndex === index}
            key={index}
          >
            <span
              aria-hidden="true"
              className="media-grip"
              title="Seret untuk mengatur urutan"
              {...handle(index)}
            />
            <MediaTile item={item} />
            <div className="media-fields">
              {item.url && (
                <MediaPreviewButton item={item}>{item.url}</MediaPreviewButton>
              )}
              <input
                aria-label={`Deskripsi gambar ${index + 1}`}
                onChange={(e) => changeItem(index, { alt: e.target.value })}
                placeholder="Deskripsi gambar"
                value={item.alt ?? ""}
              />
              <div className="admin-actions">
                <Upload
                  label={item.url ? "Atur thumbnail" : "Ganti gambar"}
                  onFiles={([image]) =>
                    changeItem(index, { image, portrait: false })
                  }
                />
                {item.url && item.image && (
                  <button
                    className="admin-secondary"
                    onClick={() => changeItem(index, { image: undefined })}
                    type="button"
                  >
                    Otomatis
                  </button>
                )}
              </div>
            </div>
            <RowActions
              index={index}
              items={form.media}
              name="media"
              update={(media) => patch({ media })}
            />
          </div>
        ))}
      </div>
    </>
  );
}
