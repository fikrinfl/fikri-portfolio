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
            {busy ? "Menyimpan…" : "Terbitkan perubahan"}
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
            <label className="form-span">
              Tautan — JSON array
              <textarea
                onChange={(event) =>
                  onSetForm({ ...form, links: event.target.value })
                }
                rows={4}
                value={form.links}
              />
            </label>
            <label className="form-span">
              Liputan foto — JSON array
              <textarea
                onChange={(event) =>
                  onSetForm({ ...form, photos: event.target.value })
                }
                rows={5}
                value={form.photos}
              />
            </label>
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
            <button className="admin-delete" onClick={onDelete} type="button">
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
            </div>
            <div className="admin-project-actions">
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
          Simpan ke draf terlebih dulu, lalu terbitkan untuk mengirim semua
          perubahan ke repo.
        </p>
        <button
          className="admin-primary"
          disabled={busy}
          onClick={onPublish}
          type="button"
        >
          Terbitkan perubahan
        </button>
      </div>
    </section>
  );
}

export function PageContentDashboardPanel({
  busy,
  content,
  onChange,
  onDisconnect,
  onPublish,
  onReload,
}: {
  busy: boolean;
  content: SiteContent;
  onChange: PatchSiteContent;
  onDisconnect: () => void;
  onPublish: () => void;
  onReload: () => void;
}) {
  return (
    <section aria-labelledby="page-content-title" className="admin-editor">
      <div className="admin-toolbar">
        <div>
          <p className="admin-step">02 / KONTEN HALAMAN</p>
          <h2 id="page-content-title">Section halaman utama</h2>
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
          <button
            className="admin-primary"
            disabled={busy}
            onClick={onPublish}
            type="button"
          >
            {busy ? "Menyimpan…" : "Terbitkan konten"}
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
      <SiteContentEditor content={content} onChange={onChange} />
      <div className="admin-publish-bottom">
        <p>
          Terbitkan untuk menyimpan isi section ke repo dan memulai pembaruan
          situs.
        </p>
        <button
          className="admin-primary"
          disabled={busy}
          onClick={onPublish}
          type="button"
        >
          {busy ? "Menyimpan…" : "Terbitkan konten"}
        </button>
      </div>
    </section>
  );
}
