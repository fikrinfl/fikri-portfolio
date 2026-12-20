import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  PageContentDashboardPanel,
  ProjectDashboardPanel,
} from "../components/dashboard-panels";
import type { AdminUser, ContentKind } from "../data/admin-api";
import {
  authenticateAdmin,
  loadAdminContent,
  publishAdminContent,
} from "../data/admin-api";
import type { ProjectForm } from "../data/project-form";
import type { Project } from "../data/projects";
import { projects as defaultProjects } from "../data/projects";
import type { SiteContent } from "../data/site-content";
import {
  normalizeSiteContent,
  siteContent as defaultSiteContent,
} from "../data/site-content";

export const Route = createFileRoute("/admin")({ component: Admin });

const emptyProject: Project = {
  id: "",
  title: "",
  year: new Date().getFullYear().toString(),
  tags: ["video"],
  category: "",
  role: "",
  work: "",
  links: [],
  photos: [],
};
const previewStorage = "portfolio-editor-preview-v1";
const emptyRevisions = { projects: "", sections: "" };
function messageFromError(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Terjadi kesalahan. Coba lagi.";
}

function useProjectDraft(
  setError: React.Dispatch<React.SetStateAction<string>>,
  setNotice: React.Dispatch<React.SetStateAction<string>>
) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [form, setForm] = useState<ProjectForm | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteCandidate, setDeleteCandidate] = useState<Project | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setForm(formFor());
    setError("");
  };

  const openEdit = (project: Project) => {
    setEditingId(project.id);
    setForm(formFor(project));
    setError("");
  };

  const saveForm = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form) {
      return;
    }
    setError("");
    try {
      const project = projectFromForm(form);
      if (
        projects.some((item) => item.id === project.id && item.id !== editingId)
      ) {
        throw new Error("ID tersebut sudah dipakai proyek lain.");
      }
      setProjects((current) => {
        const list = editingId
          ? current.map((item) => (item.id === editingId ? project : item))
          : [project, ...current];
        return project.featured
          ? list.map((item) =>
              item.id === project.id ? item : { ...item, featured: false }
            )
          : list;
      });
      setForm(null);
      setEditingId(null);
      setNotice(
        editingId
          ? "Proyek diperbarui di draf."
          : "Proyek baru ditambahkan ke draf."
      );
    } catch (cause) {
      setError(messageFromError(cause));
    }
  };

  const deleteProject = () => {
    if (!deleteCandidate) {
      return;
    }
    setProjects((current) =>
      current.filter((item) => item.id !== deleteCandidate.id)
    );
    setNotice(
      `“${deleteCandidate.title}” dihapus dari draf. Klik Terbitkan perubahan untuk menyimpan ke repo.`
    );
    setDeleteCandidate(null);
  };

  const moveProject = (id: string, direction: -1 | 1) => {
    setProjects((current) => {
      const index = current.findIndex((item) => item.id === id);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= current.length) return current;
      const list = [...current];
      [list[index], list[target]] = [list[target], list[index]];
      return list;
    });
    setNotice("Urutan proyek diperbarui di draf.");
  };
  return {
    moveProject,
    deleteCandidate,
    deleteProject,
    editingId,
    form,
    openCreate,
    openEdit,
    projects,
    saveForm,
    setDeleteCandidate,
    setForm,
    setProjects,
  };
}

function formFor(project?: Project): ProjectForm {
  const source = project ?? emptyProject;
  return {
    id: source.id,
    title: source.title,
    short: source.short ?? "",
    year: source.year,
    tags: source.tags.join(", "),
    category: source.category,
    role: source.role,
    work: source.work,
    image: source.image ?? "",
    featured: source.featured ?? false,
    links: (source.links ?? []).map((link) => ({ ...link })),
    photos: (source.photos ?? []).map((photo) => ({ ...photo })),
  };
}

function projectFromForm(form: ProjectForm): Project {
  const id =
    form.id ||
    form.title
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/gu, "")
      .replace(/[^a-z0-9]+/gu, "-")
      .replace(/^-+|-+$/gu, "");
  if (
    !(
      id &&
      form.title.trim() &&
      form.category.trim() &&
      form.role.trim() &&
      form.work.trim()
    )
  ) {
    throw new Error("Lengkapi judul, kategori, peran, dan cerita proyek.");
  }
  const validUrl = (value: string) => {
    try {
      const url = new URL(value);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  };
  const links = form.links.filter(
    (link) => link.label.trim() || link.url.trim()
  );
  const photos = form.photos.filter(
    (photo) => photo.title.trim() || photo.date.trim() || photo.url.trim()
  );
  if (links.some((link) => !link.label.trim() || !validUrl(link.url)))
    throw new Error("Lengkapi nama dan URL setiap tautan proyek.");
  if (
    photos.some(
      (photo) =>
        !photo.title.trim() || !photo.date.trim() || !validUrl(photo.url)
    )
  )
    throw new Error("Lengkapi judul, tanggal dan URL setiap liputan.");
  return {
    id,
    title: form.title.trim(),
    ...(form.short.trim() ? { short: form.short.trim() } : {}),
    year: form.year.trim(),
    tags: form.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
    category: form.category.trim(),
    role: form.role.trim(),
    work: form.work.trim(),
    ...(form.image.trim() ? { image: form.image.trim() } : {}),
    ...(form.featured ? { featured: true } : {}),
    links,
    photos,
  };
}

function Admin() {
  const [mode, setMode] = useState<
    "loading" | "login" | "preview" | "connected"
  >("loading");
  const [token, setToken] = useState("");
  const [tokenInput, setTokenInput] = useState("");
  const [user, setUser] = useState<AdminUser | null>(null);
  const [pageContent, setPageContent] =
    useState<SiteContent>(defaultSiteContent);
  const [revisions, setRevisions] = useState(emptyRevisions);
  const [activeTab, setActiveTab] = useState<"projects" | "sections">(
    "sections"
  );
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [commitUrl, setCommitUrl] = useState("");
  const {
    moveProject,
    deleteCandidate,
    deleteProject,
    editingId,
    form,
    openCreate,
    openEdit,
    projects,
    saveForm,
    setDeleteCandidate,
    setForm,
    setProjects,
  } = useProjectDraft(setError, setNotice);
  const preview = mode === "preview";

  const loadLocalDraft = () => {
    let draft: { content: SiteContent; projects: Project[] } | null = null;
    try {
      draft = JSON.parse(sessionStorage.getItem(previewStorage) ?? "null");
    } catch {
      /* Use the bundled content if storage is unavailable. */
    }
    setProjects(draft?.projects ?? defaultProjects);
    setPageContent(normalizeSiteContent(draft?.content ?? defaultSiteContent));
    setError("");
    setNotice("");
    setCommitUrl("");
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (import.meta.env.DEV && params.get("preview") === "1") {
      loadLocalDraft();
      setMode("preview");
    } else {
      setMode("login");
    }
  }, []);

  const connect = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const candidate = tokenInput.trim();
    if (!candidate || busy) return;
    setBusy(true);
    setError("");
    try {
      const account = await authenticateAdmin(candidate);
      const data = await loadAdminContent(candidate);
      setToken(candidate);
      setTokenInput("");
      setUser(account);
      setProjects(data.projects);
      setPageContent(normalizeSiteContent(data.content));
      setRevisions(data.revisions);
      setMode("connected");
    } catch (cause) {
      setError(messageFromError(cause));
    } finally {
      setBusy(false);
    }
  };

  const enterPreview = () => {
    if (!import.meta.env.DEV) return;
    const url = new URL(window.location.href);
    url.search = "?preview=1";
    window.history.replaceState(null, "", url);
    loadLocalDraft();
    setActiveTab("sections");
    setMode("preview");
  };

  const reload = async () => {
    setError("");
    setNotice("");
    setCommitUrl("");
    if (preview) {
      loadLocalDraft();
      setNotice("Draf lokal dimuat kembali.");
      return;
    }
    setBusy(true);
    try {
      const data = await loadAdminContent(token);
      setProjects(data.projects);
      setPageContent(normalizeSiteContent(data.content));
      setRevisions(data.revisions);
      setNotice("Konten terbaru dimuat dari GitHub.");
    } catch (cause) {
      setError(messageFromError(cause));
    } finally {
      setBusy(false);
    }
  };

  const publish = async (kind: ContentKind) => {
    setError("");
    setNotice("");
    setCommitUrl("");
    if (preview) {
      try {
        sessionStorage.setItem(
          previewStorage,
          JSON.stringify({ content: pageContent, projects })
        );
        setNotice(
          "Draf tersimpan di tab ini. Website publik belum diperbarui."
        );
      } catch {
        setError("Draf tidak dapat disimpan di browser ini.");
      }
      return;
    }
    if (mode !== "connected") return;
    setBusy(true);
    try {
      const saved = await publishAdminContent(
        token,
        kind,
        kind === "projects" ? projects : pageContent,
        revisions[kind]
      );
      setRevisions((current) => ({ ...current, [kind]: saved.sha }));
      setCommitUrl(saved.url);
      setNotice(
        "Konten diterbitkan ke GitHub. Website akan diperbarui setelah build selesai."
      );
    } catch (cause) {
      setError(messageFromError(cause));
    } finally {
      setBusy(false);
    }
  };
  const patchContent = <K extends keyof SiteContent>(
    section: K,
    values: Partial<SiteContent[K]>
  ) =>
    setPageContent((current) => ({
      ...current,
      [section]: { ...current[section], ...values },
    }));

  const disconnect = async () => {
    setToken("");
    setTokenInput("");
    const url = new URL(window.location.href);
    url.search = "";
    window.history.replaceState(null, "", url);
    setUser(null);
    setMode("login");
    setProjects([]);
    setPageContent(defaultSiteContent);
    setForm(null);
    setNotice("");
    setError("");
  };

  const editing = preview || mode === "connected";
  return (
    <main
      className={`admin-page admin-studio ${editing ? "admin-is-editing" : ""}`}
    >
      <header className="studio-header">
        <div className="studio-identity">
          <a href={import.meta.env.BASE_URL} className="studio-brand">
            FIKRI NAUFAL
          </a>
          <span className="studio-divider" />
          <span>Dashboard</span>
        </div>
        <div className="studio-header-actions">
          {preview && (
            <span className="studio-preview-status">
              <span /> Preview lokal
            </span>
          )}
          {user && (
            <span className="studio-account">
              <img alt="" src={user.avatar} width="26" height="26" /> @
              {user.login}
            </span>
          )}
          {editing && (
            <button
              type="button"
              className="admin-secondary"
              onClick={disconnect}
            >
              Keluar
            </button>
          )}
          <a className="studio-site-link" href={import.meta.env.BASE_URL}>
            Lihat website ↗
          </a>
        </div>
      </header>
      {editing ? (
        <div className="studio-main">
          <div className="studio-heading">
            <div>
              <p className="studio-breadcrumb">PORTFOLIO / EDITOR</p>
              <h1>Kelola portfolio.</h1>
              <p>Atur isi dan tampilan setiap section.</p>
            </div>
            <button
              className="admin-primary studio-save"
              type="button"
              onClick={() => void publish(activeTab)}
              disabled={busy}
            >
              {busy
                ? "Menyimpan…"
                : preview
                  ? "Simpan draf"
                  : "Terbitkan perubahan"}
            </button>
          </div>
          <div className="studio-tabs" aria-label="Jenis konten">
            <button
              aria-pressed={activeTab === "sections"}
              className={activeTab === "sections" ? "active" : ""}
              onClick={() => setActiveTab("sections")}
              type="button"
            >
              Section halaman
            </button>
            <button
              aria-pressed={activeTab === "projects"}
              className={activeTab === "projects" ? "active" : ""}
              onClick={() => setActiveTab("projects")}
              type="button"
            >
              Proyek <span>{projects.length}</span>
            </button>
          </div>
          <div aria-live="polite">
            {notice && (
              <p className="admin-notice">
                {notice}{" "}
                {commitUrl && (
                  <a href={commitUrl} target="_blank" rel="noreferrer">
                    Lihat commit ↗
                  </a>
                )}
              </p>
            )}
          </div>
          {error && (
            <p className="admin-error" role="alert">
              {error}
            </p>
          )}
          {activeTab === "sections" ? (
            <PageContentDashboardPanel
              content={pageContent}
              projects={projects}
              onChange={patchContent}
              onReload={reload}
            />
          ) : (
            <ProjectDashboardPanel
              content={pageContent}
              onMove={moveProject}
              busy={busy}
              preview={preview}
              deleteCandidate={deleteCandidate}
              editingId={editingId}
              form={form}
              onCancelDelete={() => setDeleteCandidate(null)}
              onCreate={openCreate}
              onDelete={deleteProject}
              onDisconnect={disconnect}
              onEdit={openEdit}
              onPublish={() => void publish("projects")}
              onReload={reload}
              onSave={saveForm}
              onSetDeleteCandidate={setDeleteCandidate}
              onSetForm={setForm}
              projects={projects}
            />
          )}
        </div>
      ) : (
        <div className="studio-login-wrap">
          <section className="studio-login" aria-labelledby="connect-title">
            <p className="studio-breadcrumb">DASHBOARD PRIBADI</p>
            <h1 id="connect-title">
              Masuk ke
              <br />
              editor.
            </h1>
            <p>
              Hubungkan akun GitHub kamu untuk mengelola konten dan menerbitkan
              perubahan portfolio.
            </p>
            {mode === "loading" ? (
              <p>Sedang memeriksa sesi...</p>
            ) : (
              <>
                <form className="admin-login-form" onSubmit={connect}>
                  <label htmlFor="github-token">
                    Fine-grained token GitHub
                  </label>
                  <input
                    id="github-token"
                    type="password"
                    autoComplete="off"
                    value={tokenInput}
                    onChange={(event) => setTokenInput(event.target.value)}
                    required
                  />
                  <button
                    className="studio-github-login"
                    type="submit"
                    disabled={busy || !tokenInput.trim()}
                  >
                    {busy ? "Memeriksa token..." : "Masuk dengan token"}
                  </button>
                </form>
                <a
                  className="admin-token-link"
                  href="https://github.com/settings/personal-access-tokens/new"
                  target="_blank"
                  rel="noreferrer"
                >
                  Buat token GitHub
                </a>
                <p className="studio-setup-note">
                  Gunakan token akun fikrinfl dengan akses repository
                  fikrinfl/fikri-portfolio dan Contents: Read and write. Token
                  yang masih berlaku bisa dipakai kembali.
                </p>
                {import.meta.env.DEV && (
                  <button
                    className="admin-secondary studio-preview-enter"
                    onClick={enterPreview}
                    type="button"
                  >
                    Buka preview editor lokal
                  </button>
                )}
              </>
            )}
            {error && (
              <p className="admin-error" role="alert">
                {error}
              </p>
            )}
            <p className="studio-login-foot">
              Akses terbatas untuk pemilik portfolio.
            </p>
          </section>
          <div className="studio-login-art" aria-hidden="true">
            <span>
              FIKRI
              <br />
              NAUFAL<span>.</span>
            </span>
            <p>PORTFOLIO EDITOR</p>
          </div>
        </div>
      )}
    </main>
  );
}
