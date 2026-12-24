import { useEffect, useRef, useState } from "react";
import { previewMessage, previewReady } from "../data/preview";
import type { ProjectForm } from "../data/project-form";
import type { Project } from "../data/projects";
import type { SectionId, SiteContent } from "../data/site-content";
import { sectionLabels } from "../data/site-content";
import { ProjectDialog } from "./projects";
import { CoverEditor, DetailEditor, useRowDrag } from "./showcase-editor";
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
  projects,
}: {
  busy: boolean;
  preview: boolean;
  content: SiteContent;
  onMove: (id: string, target: number) => void;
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
  projects: Project[];
}) {
  const { list, draggingIndex, handle } = useRowDrag(
    projects.length,
    (from, to) => onMove(projects[from].id, to),
    busy
  );
  const [showModal, setShowModal] = useState(false);
  const patch = (values: Partial<ProjectForm>) =>
    onSetForm((current) => current && { ...current, ...values });
  const draft = form && {
    ...form,
    tags: form.tags.split(",").map((t) => t.trim()),
    title: form.title || "Judul proyek",
  };
  let visibleProjects = projects;
  if (draft) {
    visibleProjects = editingId
      ? projects.map((p) => (p.id === editingId ? draft : p))
      : [draft, ...projects];
  }
  return (
    <section aria-labelledby="projects-title" className="admin-editor">
      <div className="studio-editor-toolbar">
        <div>
          <h2 id="projects-title">Showcase Karya</h2>
          <p>Seret pegangan untuk mengatur urutan semua karya di beranda.</p>
        </div>
        {!form && (
          <div className="admin-actions">
            <button
              className="admin-secondary"
              disabled={busy}
              onClick={onReload}
              type="button"
            >
              Muat ulang
            </button>
            <button
              className="admin-primary"
              disabled={busy}
              onClick={onCreate}
              type="button"
            >
              + Tambah proyek
            </button>
          </div>
        )}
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
                <CoverEditor form={form} patch={patch} />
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
                    value={form.category}
                  />
                </label>
                <label className="form-span">
                  Peran / kredit
                  <input
                    onChange={(event) =>
                      onSetForm({ ...form, role: event.target.value })
                    }
                    value={form.role}
                  />
                </label>
                <label className="form-span">
                  Deskripsi
                  <textarea
                    onChange={(event) =>
                      onSetForm({ ...form, work: event.target.value })
                    }
                    required
                    rows={4}
                    value={form.work}
                  />
                </label>
                <label className="form-span">
                  Tag — pisahkan dengan koma
                  <input
                    onChange={(event) =>
                      onSetForm({ ...form, tags: event.target.value })
                    }
                    placeholder="video, motion, design, photo"
                    value={form.tags}
                  />
                </label>
                <DetailEditor form={form} patch={patch} />
                <div className="form-span project-link-editor">
                  <h4>Tautan publikasi</h4>
                  {form.links.map((link, index) => (
                    <div className="editor-list-item" key={index}>
                      <label>
                        Nama tautan
                        <input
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
                          value={link.label}
                        />
                      </label>
                      <label>
                        URL
                        <input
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
                          type="url"
                          value={link.url}
                        />
                      </label>
                      <button
                        className="admin-delete"
                        onClick={() =>
                          onSetForm({
                            ...form,
                            links: form.links.filter((_, i) => i !== index),
                          })
                        }
                        type="button"
                      >
                        Hapus tautan
                      </button>
                    </div>
                  ))}
                  <button
                    className="admin-secondary"
                    onClick={() =>
                      onSetForm({
                        ...form,
                        links: [...form.links, { label: "", url: "" }],
                      })
                    }
                    type="button"
                  >
                    + Tambah tautan
                  </button>
                </div>
                <div className="form-span project-link-editor">
                  <h4>Liputan foto</h4>
                  {form.photos.map((photo, index) => (
                    <div className="editor-list-item" key={index}>
                      <label>
                        Judul liputan
                        <input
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
                          value={photo.title}
                        />
                      </label>
                      <label>
                        Tanggal
                        <input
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
                          value={photo.date}
                        />
                      </label>
                      <label>
                        URL
                        <input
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
                          type="url"
                          value={photo.url}
                        />
                      </label>
                      <button
                        className="admin-delete"
                        onClick={() =>
                          onSetForm({
                            ...form,
                            photos: form.photos.filter((_, i) => i !== index),
                          })
                        }
                        type="button"
                      >
                        Hapus liputan
                      </button>
                    </div>
                  ))}
                  <button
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
                    type="button"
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
              {showModal && draft && (
                <ProjectDialog
                  onClose={() => setShowModal(false)}
                  project={draft}
                />
              )}
              <div className="form-footer">
                <button
                  className="admin-secondary"
                  onClick={() => setShowModal(true)}
                  type="button"
                >
                  Pratinjau modal
                </button>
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

          {!form && (
            <>
              <div className="admin-project-list" ref={list}>
                {projects.map((project, index) => (
                  <article
                    className="admin-project"
                    data-dragging={draggingIndex === index}
                    key={project.id}
                  >
                    <span
                      aria-hidden="true"
                      className="media-grip"
                      title="Seret untuk mengatur urutan"
                      {...handle(index)}
                    />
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
                        className="admin-secondary"
                        disabled={busy || index === 0}
                        onClick={() => onMove(project.id, index - 1)}
                        type="button"
                      >
                        ↑
                      </button>
                      <button
                        aria-label={`Turunkan urutan ${project.title}`}
                        className="admin-secondary"
                        disabled={busy || index === projects.length - 1}
                        onClick={() => onMove(project.id, index + 1)}
                        type="button"
                      >
                        ↓
                      </button>
                      <button
                        className="admin-secondary"
                        disabled={busy}
                        onClick={() => onEdit(project)}
                        type="button"
                      >
                        Edit
                      </button>
                      <button
                        className="admin-delete"
                        disabled={busy}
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
            </>
          )}
        </div>
        <PortfolioPreview
          content={content}
          projects={visibleProjects}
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
    if (!viewport.current) {
      return;
    }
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
      ) {
        send();
      }
    };
    window.addEventListener("message", ready);
    return () => window.removeEventListener("message", ready);
  }, [content, projects, section]);
  return (
    <aside aria-label="Preview website" className="dashboard-preview">
      <div className="preview-heading">
        <div>
          <span className="preview-dot" />
          <strong>Live preview</strong>
          <p>{sectionLabels[section]}</p>
        </div>
        <fieldset aria-label="Ukuran preview" className="preview-device-group">
          <button
            aria-pressed={device === "desktop"}
            className={device === "desktop" ? "active" : ""}
            onClick={() => setDevice("desktop")}
            type="button"
          >
            <svg
              aria-hidden="true"
              fill="none"
              height="18"
              stroke="currentColor"
              strokeWidth="1.5"
              viewBox="0 0 24 24"
              width="18"
            >
              <rect height="13" rx="2" width="18" x="3" y="4" />
              <path d="M8 21h8m-4-4v4" />
            </svg>
            Desktop
          </button>
          <button
            aria-pressed={device === "mobile"}
            className={device === "mobile" ? "active" : ""}
            onClick={() => setDevice("mobile")}
            type="button"
          >
            <svg
              aria-hidden="true"
              fill="none"
              height="18"
              stroke="currentColor"
              strokeWidth="1.5"
              viewBox="0 0 24 24"
              width="16"
            >
              <rect height="20" rx="2" width="12" x="6" y="2" />
              <path d="M10 18h4" />
            </svg>
            Ponsel
          </button>
        </fieldset>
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
            {/* biome-ignore lint/security/useIframeSandbox: The same-origin site preview needs scripts and access to local draft images. */}
            <iframe
              key={device}
              ref={iframe}
              src={`${import.meta.env.BASE_URL}?editor-preview=1`}
              style={{ width, height, transform: `scale(${scale})` }}
              title="Preview perubahan portfolio"
            />
          </div>
        </div>
      </div>
      <p className="preview-caption">
        {section === "work"
          ? "Klik kartu karya untuk membuka detail."
          : "Perubahan teks dan warna muncul langsung di sini."}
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
          <h2>Bagian halaman</h2>
          <p>Pilih bagian yang ingin diubah.</p>
        </div>
        <button className="admin-secondary" onClick={onReload} type="button">
          Muat ulang draf
        </button>
      </div>
      <div className="studio-editor-workspace">
        <SiteContentEditor
          content={content}
          onChange={onChange}
          onSelect={setSection}
          section={section}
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
