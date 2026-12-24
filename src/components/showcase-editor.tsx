import { useState } from "react";
import type { ProjectForm } from "../data/project-form";
import type { ProjectMedia } from "../data/projects";
import { socialPreview } from "../data/social-media";
import { coverFormats, imageFormats, stageFiles } from "../data/uploads";
import { MediaTile } from "./project-media";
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
  function move(step: number) {
    const copy = items.slice();
    copy.splice(index + step, 0, ...copy.splice(index, 1));
    update(copy);
  }
  return (
    <div className="row-actions">
      <button
        aria-label={`Naikkan ${name} ${index + 1}`}
        className="admin-secondary"
        disabled={!index}
        onClick={() => move(-1)}
        type="button"
      >
        ↑
      </button>
      <button
        aria-label={`Turunkan ${name} ${index + 1}`}
        className="admin-secondary"
        disabled={index === items.length - 1}
        onClick={() => move(1)}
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

export function DetailEditor({ form, patch }: Props) {
  const [link, setLink] = useState("");
  const [error, setError] = useState("");
  const addLink = () => {
    const preview = socialPreview(link);
    if (!preview) {
      setError(
        "Masukkan URL video YouTube atau postingan Instagram yang valid."
      );
      return;
    }
    patch({ media: [...form.media, { url: preview.href }] });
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
      <div className="form-span project-link-editor insert-media">
        <h4>Galeri modal ({form.media.length})</h4>
        <div className="admin-actions">
          <Upload
            label="+ Unggah gambar"
            multiple
            onFiles={(urls, files) =>
              patch({
                media: [
                  ...form.media,
                  ...urls.map((image, i) => ({
                    image,
                    alt: files[i].name.replace(extension, ""),
                  })),
                ],
              })
            }
          />
          <span>Maksimal 25 MB per gambar</span>
        </div>
        <div className="link-row">
          <input
            aria-label="Tautan YouTube atau Instagram"
            onChange={(e) => setLink(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addLink();
              }
            }}
            placeholder="Tautan YouTube atau Instagram"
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
          <div className="media-row" key={index}>
            <MediaTile item={item} />
            <div className="media-fields">
              {item.url && (
                <a href={item.url} rel="noreferrer" target="_blank">
                  {item.url} ↗
                </a>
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
