import { useEffect, useRef, useState } from "react";
import type { SectionId } from "../data/site-content";
import { sectionLabels } from "../data/site-content";
import { previewMessage, previewReady } from "../data/preview";
import type { ProjectForm } from "../data/project-form";
import type { Project } from "../data/projects";
import type { SiteContent } from "../data/site-content";
import type { PatchSiteContent } from "./site-content-editor";
import { SiteContentEditor } from "./site-content-editor";

export function DashboardTabContent({
  activeTab,
  projects,
  sections,
}: {
  activeTab: "projects" | "sections";
  projects: React.ReactNode;
  sections: React.ReactNode;
}) {
  return activeTab === "projects" ? projects : sections;
}

export function ProjectDashboardPanel({
  busy,
  preview,
  content,
  onMove,
  deleteCandidate,
  editingId,
  form,
  onCancelDelete,
  onCreate,
  onDelete,
  onEdit,
  onPublish,
  onReload,
  onSave,
  onSetDeleteCandidate,
  onSetForm,
  onDisconnect,
  projects,
}: {
  busy: boolean;
  preview: boolean;
  content: SiteContent;
  onMove: (id: string, direction: -1 | 1) => void;
  deleteCandidate: Project | null;
  editingId: string | null;
  form: ProjectForm | null;
  onCancelDelete: () => void;
  onCreate: () => void;
  onDelete: () => void;
  onEdit: (project: Project) => void;
  onPublish: () => void;
  onReload: () => void;
  onSave: (event: React.FormEvent<HTMLFormElement>) => void;
  onSetDeleteCandidate: (project: Project | null) => void;
  onSetForm: React.Dispatch<React.SetStateAction<ProjectForm | null>>;
  onDisconnect: () => void;
  projects: Project[];
}) {
  return (
    <section aria-labelledby="projects-title" className="admin-editor">
      <div className="admin-toolbar">
        <div>
          <p className="admin-step">02 / ISI PORTFOLIO</p>
          <h2 id="projects-title">{projects.length} proyek</h2>
        </div>
        <div className="admin-actions">
          <button
            className="admin-secondary"
            disabled={busy}
            onClick={onReload}
            type="button"
          >
            Muat ulang
          </button>
          <button className="admin-secondary" onClick={onCreate} type="button">
            + Tambah proyek
          </button>
          <button
            className="admin-primary"
            disabled={busy}
            onClick={onPublish}
            type="button"
          >
            {busy
              ? "Menyimpan…"
              : preview
                ? "Simpan draf"
                : "Terbitkan perubahan"}
          </button>
          <button
            aria-label="Putuskan koneksi GitHub"
            className="admin-disconnect"
            onClick={onDisconnect}
            type="button"
          >
            Keluar
          </button>
        </div>
      </div>

      <div className="studio-project-workspace">
        <div className="studio-project-content">
          {form && (
            <form className="project-form" onSubmit={onSave}>
              <div className="form-heading">
                <div>
                  <p className="admin-step">
                    {editingId ? "UBAH PROYEK" : "PROYEK BARU"}
                  </p>
                  <h3>{editingId ? "Edit detail karya" : "Tambahkan karya"}</h3>
                </div>
                <button
                  aria-label="Tutup formulir"
                  className="admin-disconnect"
                  onClick={() => onSetForm(null)}
                  type="button"
                >
                  ×
                </button>
              </div>
              <div className="form-grid">
                <label>
                  Judul
                  <input
                    autoFocus
                    onChange={(event) =>
                      onSetForm({ ...form, title: event.target.value })
                    }
                    required
                    value={form.title}
                  />
                </label>
                <label>
                  Nama pendek di kartu
                  <input
                    onChange={(event) =>
                      onSetForm({ ...form, short: event.target.value })
                    }
                    placeholder="Opsional"
                    value={form.short}
                  />
                </label>
                <label>
                  Tahun
                  <input
                    onChange={(event) =>
                      onSetForm({ ...form, year: event.target.value })
                    }
                    value={form.year}
                  />
                </label>
                <label>
                  Kategori
                  <input
                    onChange={(event) =>
                      onSetForm({ ...form, category: event.target.value })
                    }
                    required
                    value={form.category}
                  />
                </label>
                <label className="form-span">
                  Peran / kredit
                  <input
                    onChange={(event) =>
                      onSetForm({ ...form, role: event.target.value })
                    }
                    required
                    value={form.role}
                  />
                </label>
                <label className="form-span">
                  Cerita proyek
                  <textarea
                    onChange={(event) =>
                      onSetForm({ ...form, work: event.target.value })
                    }
                    required
                    rows={4}
                    value={form.work}
                  />
                </label>
                <label>
                  Tag — pisahkan dengan koma
                  <input
                    onChange={(event) =>
                      onSetForm({ ...form, tags: event.target.value })
                    }
                    placeholder="video, motion, design, photo"
                    value={form.tags}
                  />
                </label>
                <label>
                  Path gambar
                  <input
                    onChange={(event) =>
                      onSetForm({ ...form, image: event.target.value })
                    }
                    placeholder="assets/nama-file.jpg"
                    value={form.image}
                  />
                </label>
                <div className="form-span project-link-editor">
                  <h4>Tautan publikasi</h4>
                  {form.links.map((link, index) => (
                    <div key={index} className="editor-list-item">
                      <label>
                        Nama tautan
                        <input
                          value={link.label}
                          onChange={(event) =>
                            onSetForm({
                              ...form,
                              links: form.links.map((item, i) =>
                                i === index
                                  ? { ...item, label: event.target.value }
                                  : item
                              ),
                            })
                          }
                        />
                      </label>
                      <label>
                        URL
                        <input
                          type="url"
                          value={link.url}
                          onChange={(event) =>
                            onSetForm({
                              ...form,
                              links: form.links.map((item, i) =>
                                i === index
                                  ? { ...item, url: event.target.value }
                                  : item
                              ),
                            })
                          }
                        />
                      </label>
                      <button
                        type="button"
                        className="admin-delete"
                        onClick={() =>
                          onSetForm({
                            ...form,
                            links: form.links.filter((_, i) => i !== index),
                          })
                        }
                      >
                        Hapus tautan
                      </button>
                    </div>
                  ))}
                  <button
                    className="admin-secondary"
                    type="button"
                    onClick={() =>
                      onSetForm({
                        ...form,
                        links: [...form.links, { label: "", url: "" }],
                      })
                    }
                  >
                    + Tambah tautan
                  </button>
                </div>
                <div className="form-span project-link-editor">
                  <h4>Liputan foto</h4>
                  {form.photos.map((photo, index) => (
                    <div key={index} className="editor-list-item">
                      <label>
                        Judul liputan
                        <input
                          value={photo.title}
                          onChange={(event) =>
                            onSetForm({
                              ...form,
                              photos: form.photos.map((item, i) =>
                                i === index
                                  ? { ...item, title: event.target.value }
                                  : item
                              ),
                            })
                          }
                        />
                      </label>
                      <label>
                        Tanggal
                        <input
                          value={photo.date}
                          onChange={(event) =>
                            onSetForm({
                              ...form,
                              photos: form.photos.map((item, i) =>
                                i === index
                                  ? { ...item, date: event.target.value }
                                  : item
                              ),
                            })
                          }
                        />
                      </label>
                      <label>
                        URL
                        <input
                          type="url"
                          value={photo.url}
                          onChange={(event) =>
                            onSetForm({
                              ...form,
                              photos: form.photos.map((item, i) =>
                                i === index
                                  ? { ...item, url: event.target.value }
                                  : item
                              ),
                            })
                          }
                        />
                      </label>
                      <button
                        type="button"
                        className="admin-delete"
                        onClick={() =>
                          onSetForm({
                            ...form,
                            photos: form.photos.filter((_, i) => i !== index),
                          })
                        }
                      >
                        Hapus liputan
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="admin-secondary"
                    onClick={() =>
                      onSetForm({
                        ...form,
                        photos: [
                          ...form.photos,
                          { title: "", date: "", url: "" },
                        ],
                      })
                    }
                  >
                    + Tambah liputan
                  </button>
                </div>
                <label className="form-check">
                  <input
                    checked={form.featured}
                    onChange={(event) =>
                      onSetForm({ ...form, featured: event.target.checked })
                    }
                    type="checkbox"
                  />{" "}
                  Tandai sebagai pilihan
                </label>
              </div>
              <div className="form-footer">
                <button
                  className="admin-secondary"
                  onClick={() => onSetForm(null)}
                  type="button"
                >
                  Batal
                </button>
                <button className="admin-primary" type="submit">
                  Simpan ke draf
                </button>
              </div>
            </form>
          )}

          {deleteCandidate && (
            <div
              aria-describedby="delete-description"
              aria-labelledby="delete-title"
              className="admin-confirm"
              role="alertdialog"
            >
              <div>
                <p className="admin-step">KONFIRMASI HAPUS</p>
                <h3 id="delete-title">Hapus “{deleteCandidate.title}”?</h3>
                <p id="delete-description">
                  Proyek dihapus dari draf dashboard. Perubahan baru masuk repo
                  setelah diterbitkan.
                </p>
              </div>
              <div className="admin-project-actions">
                <button
                  className="admin-secondary"
                  onClick={onCancelDelete}
                  type="button"
                >
                  Batal
                </button>
                <button
                  className="admin-delete"
                  onClick={onDelete}
                  type="button"
                >
                  Hapus proyek
                </button>
              </div>
            </div>
          )}

          <div className="admin-project-list">
            {projects.map((project, index) => (
              <article className="admin-project" key={project.id}>
                <span className="admin-project-index">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="admin-project-copy">
                  <p>
                    {project.category} · {project.year}
                  </p>
                  <h3>{project.title}</h3>
                  <span>{project.role}</span>
                  {project.featured && (
                    <span className="project-featured-label">
                      Proyek unggulan
                    </span>
                  )}
                </div>
                <div className="admin-project-actions">
                  <button
                    aria-label={`Naikkan urutan ${project.title}`}
                    disabled={index === 0}
                    className="admin-secondary"
                    type="button"
                    onClick={() => onMove(project.id, -1)}
                  >
                    ↑
                  </button>
                  <button
                    aria-label={`Turunkan urutan ${project.title}`}
                    disabled={index === projects.length - 1}
                    className="admin-secondary"
                    type="button"
                    onClick={() => onMove(project.id, 1)}
                  >
                    ↓
                  </button>
                  <button
                    className="admin-secondary"
                    onClick={() => onEdit(project)}
                    type="button"
                  >
                    Edit
                  </button>
                  <button
                    className="admin-delete"
                    onClick={() => onSetDeleteCandidate(project)}
                    type="button"
                  >
                    Hapus
                  </button>
                </div>
              </article>
            ))}
          </div>
          <div className="admin-publish-bottom">
            <p>
              {preview
                ? "Simpan draf untuk melihat perubahan di preview lokal."
                : "Simpan ke draf terlebih dulu, lalu terbitkan untuk mengirim perubahan ke repo."}
            </p>
            <button
              className="admin-primary"
              disabled={busy}
              onClick={onPublish}
              type="button"
            >
              {preview ? "Simpan draf" : "Terbitkan perubahan"}
            </button>
          </div>
        </div>
        <PortfolioPreview
          content={content}
          projects={projects}
          section="work"
        />
      </div>
    </section>
  );
}

function PortfolioPreview({
  content,
  projects,
  section,
}: {
  content: SiteContent;
  projects: Project[];
  section: SectionId;
}) {
  const iframe = useRef<HTMLIFrameElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [available, setAvailable] = useState(500);
  const width = device === "desktop" ? 1160 : 390;
  const height = device === "desktop" ? 840 : 740;
  const scale = Math.min(1, available / width);
  const send = () =>
    iframe.current?.contentWindow?.postMessage(
      { type: previewMessage, draft: { content, projects, section } },
      window.location.origin
    );
  useEffect(() => {
    if (!viewport.current) return;
    const observer = new ResizeObserver(([entry]) =>
      setAvailable(Math.max(1, entry.contentRect.width))
    );
    observer.observe(viewport.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    send();
    const ready = (event: MessageEvent) => {
      if (
        event.origin === window.location.origin &&
        event.source === iframe.current?.contentWindow &&
        event.data?.type === previewReady
      )
        send();
    };
    window.addEventListener("message", ready);
    return () => window.removeEventListener("message", ready);
  }, [content, projects, section]);
  return (
    <aside className="dashboard-preview" aria-label="Preview website">
      <div className="preview-heading">
        <div>
          <span className="preview-dot" />
          <strong>Live preview</strong>
          <p>{sectionLabels[section]}</p>
        </div>
        <div className="preview-device-group" aria-label="Ukuran preview">
          <button
            type="button"
            aria-pressed={device === "desktop"}
            className={device === "desktop" ? "active" : ""}
            onClick={() => setDevice("desktop")}
          >
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <rect x="3" y="4" width="18" height="13" rx="2" />
              <path d="M8 21h8m-4-4v4" />
            </svg>
            Desktop
          </button>
          <button
            type="button"
            aria-pressed={device === "mobile"}
            className={device === "mobile" ? "active" : ""}
            onClick={() => setDevice("mobile")}
          >
            <svg
              aria-hidden="true"
              width="16"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <rect x="6" y="2" width="12" height="20" rx="2" />
              <path d="M10 18h4" />
            </svg>
            Ponsel
          </button>
        </div>
      </div>
      <div className="preview-browser">
        <div className="preview-browser-bar">
          <div>
            <i />
            <i />
            <i />
          </div>
          <span>fikri-portfolio / {sectionLabels[section]}</span>
        </div>
        <div className="preview-viewport" ref={viewport}>
          <div
            className="preview-frame"
            style={{ width: width * scale, height: height * scale }}
          >
            <iframe
              key={device}
              title="Preview perubahan portfolio"
              src={`${import.meta.env.BASE_URL}?editor-preview=1`}
              ref={iframe}
              onLoad={send}
              style={{ width, height, transform: `scale(${scale})` }}
            />
          </div>
        </div>
      </div>
      <p className="preview-caption">
        Perubahan teks dan warna muncul langsung di sini.
      </p>
    </aside>
  );
}

export function PageContentDashboardPanel({
  content,
  projects,
  onChange,
  onReload,
}: {
  content: SiteContent;
  projects: Project[];
  onChange: PatchSiteContent;
  onReload: () => void;
}) {
  const [section, setSection] = useState<SectionId>("hero");
  return (
    <section
      aria-label="Editor section halaman"
      className="admin-editor studio-content-editor"
    >
      <div className="studio-editor-toolbar">
        <div>
          <h2>Section halaman</h2>
          <p>Pilih section yang ingin diubah.</p>
        </div>
        <button className="admin-secondary" onClick={onReload} type="button">
          Muat ulang draf
        </button>
      </div>
      <div className="studio-editor-workspace">
        <SiteContentEditor
          content={content}
          onChange={onChange}
          section={section}
          onSelect={setSection}
        />
        <PortfolioPreview
          content={content}
          projects={projects}
          section={section}
        />
      </div>
    </section>
  );
}
