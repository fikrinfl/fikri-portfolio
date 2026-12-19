import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  DashboardTabContent,
  PageContentDashboardPanel,
  ProjectDashboardPanel,
} from "../components/dashboard-panels";
import type { ProjectForm } from "../data/project-form";
import type { Project } from "../data/projects";
import type { SiteContent } from "../data/site-content";
import { siteContent as defaultSiteContent } from "../data/site-content";

export const Route = createFileRoute("/admin")({ component: Admin });

const apiRoot = "https://api.github.com";
const repoPath = "repos/fikrinfl/fikri-portfolio";
const dataPath = "src/data/projects.json";
const pageContentPath = "src/data/site-content.json";
const tokenUrl = "https://github.com/settings/personal-access-tokens/new";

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

interface GithubFile {
  content: string;
  sha: string;
}

interface PublishJsonInput {
  branch?: string;
  content: unknown;
  message: string;
  path: string;
  setBusy: React.Dispatch<React.SetStateAction<boolean>>;
  setCommitUrl: React.Dispatch<React.SetStateAction<string>>;
  setError: React.Dispatch<React.SetStateAction<string>>;
  setNotice: React.Dispatch<React.SetStateAction<string>>;
  successMessage: string;
  token: string;
}

function messageFromError(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Terjadi kesalahan. Coba lagi.";
}

async function githubRequest<T>(
  path: string,
  token: string,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(`${apiRoot}/${path}`, {
    ...init,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      ...init?.headers,
    },
  });
  const result = (await response.json()) as T & { message?: string };
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new Error(
        "Token tidak valid atau izin Contents belum Read and write."
      );
    }
    if (response.status === 409 || response.status === 422) {
      throw new Error(
        "Data repo berubah atau commit bentrok. Muat ulang data lalu coba lagi."
      );
    }
    throw new Error(
      result.message || `GitHub API merespons ${response.status}.`
    );
  }
  return result;
}

function decodeContent(content: string) {
  const bytes = Uint8Array.from(
    atob(content.replaceAll("\n", "")),
    (character) => character.charCodeAt(0)
  );
  return new TextDecoder().decode(bytes);
}

function encodeContent(content: string) {
  const bytes = new TextEncoder().encode(content);
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

async function publishJson({
  branch = "main",
  content,
  message,
  path,
  successMessage,
  token,
  setBusy,
  setCommitUrl,
  setError,
  setNotice,
}: PublishJsonInput) {
  setBusy(true);
  setError("");
  setNotice("");
  setCommitUrl("");
  try {
    const current = await githubRequest<GithubFile>(
      `${repoPath}/contents/${path}?ref=${branch}`,
      token
    );
    const response = await githubRequest<{ commit: { html_url: string } }>(
      `${repoPath}/contents/${path}`,
      token,
      {
        method: "PUT",
        body: JSON.stringify({
          message,
          content: encodeContent(`${JSON.stringify(content, null, 2)}\n`),
          sha: current.sha,
          branch,
        }),
        headers: { "Content-Type": "application/json" },
      }
    );
    setCommitUrl(response.commit.html_url);
    setNotice(successMessage);
  } catch (cause) {
    setError(messageFromError(cause));
  } finally {
    setBusy(false);
  }
}

function mergeSiteContent<K extends keyof SiteContent>(
  current: SiteContent | null,
  section: K,
  values: Partial<SiteContent[K]>
) {
  if (!current) {
    return current;
  }
  return {
    ...current,
    [section]: { ...current[section], ...values },
  };
}

interface DashboardSetters {
  setBusy: React.Dispatch<React.SetStateAction<boolean>>;
  setError: React.Dispatch<React.SetStateAction<string>>;
  setNotice: React.Dispatch<React.SetStateAction<string>>;
  setPageContent: React.Dispatch<React.SetStateAction<SiteContent | null>>;
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  setToken: React.Dispatch<React.SetStateAction<string>>;
  setTokenInput: React.Dispatch<React.SetStateAction<string>>;
}

async function loadDashboard(accessToken: string) {
  const [projectFile, contentFile] = await Promise.all([
    githubRequest<GithubFile>(
      `${repoPath}/contents/${dataPath}?ref=main`,
      accessToken
    ),
    githubRequest<GithubFile>(
      `${repoPath}/contents/${pageContentPath}?ref=main`,
      accessToken
    ),
  ]);
  return {
    projects: JSON.parse(decodeContent(projectFile.content)) as Project[],
    pageContent: JSON.parse(decodeContent(contentFile.content)) as SiteContent,
  };
}

async function connectDashboard(
  event: React.FormEvent<HTMLFormElement>,
  tokenInput: string,
  setters: DashboardSetters
) {
  event.preventDefault();
  const candidate = tokenInput.trim();
  if (!candidate) {
    return;
  }
  setters.setBusy(true);
  setters.setError("");
  setters.setNotice("");
  try {
    const loaded = await loadDashboard(candidate);
    setters.setToken(candidate);
    setters.setProjects(loaded.projects);
    setters.setPageContent(loaded.pageContent);
    setters.setNotice(
      `${loaded.projects.length} proyek dan konten section berhasil dimuat dari repo.`
    );
    setters.setTokenInput("");
  } catch (cause) {
    setters.setError(messageFromError(cause));
  } finally {
    setters.setBusy(false);
  }
}

async function reloadDashboard(token: string, setters: DashboardSetters) {
  setters.setBusy(true);
  setters.setError("");
  try {
    const loaded = await loadDashboard(token);
    setters.setProjects(loaded.projects);
    setters.setPageContent(loaded.pageContent);
    setters.setNotice(
      "Proyek dan konten halaman terbaru dari repo sudah dimuat."
    );
  } catch (cause) {
    setters.setError(messageFromError(cause));
  } finally {
    setters.setBusy(false);
  }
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
        editingId &&
        projects.some((item) => item.id === project.id && item.id !== editingId)
      ) {
        throw new Error("ID tersebut sudah dipakai proyek lain.");
      }
      setProjects((current) =>
        editingId
          ? current.map((item) => (item.id === editingId ? project : item))
          : [project, ...current]
      );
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

  return {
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
    links: JSON.stringify(source.links ?? [], null, 2),
    photos: JSON.stringify(source.photos ?? [], null, 2),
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
  let links: Project["links"];
  let photos: Project["photos"];
  try {
    links = JSON.parse(form.links || "[]") as Project["links"];
    photos = JSON.parse(form.photos || "[]") as Project["photos"];
    if (!(Array.isArray(links) && Array.isArray(photos))) {
      throw new Error("Nilainya bukan array JSON.");
    }
  } catch (cause) {
    throw new Error("Tautan dan liputan harus berupa JSON array yang valid.", {
      cause,
    });
  }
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
  const [tokenInput, setTokenInput] = useState("");
  const [token, setToken] = useState("");
  const [pageContent, setPageContent] = useState<SiteContent | null>(null);
  const [activeTab, setActiveTab] = useState<"projects" | "sections">(
    "projects"
  );
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [commitUrl, setCommitUrl] = useState("");
  const projectDraft = useProjectDraft(setError, setNotice);
  const {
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
  } = projectDraft;
  const dashboardSetters = {
    setBusy,
    setError,
    setNotice,
    setPageContent,
    setProjects,
    setToken,
    setTokenInput,
  };
  const connectGithub = (event: React.FormEvent<HTMLFormElement>) =>
    connectDashboard(event, tokenInput, dashboardSetters);
  const reloadProjects = () => reloadDashboard(token, dashboardSetters);

  const publishProjects = () =>
    publishJson({
      content: projects,
      message: "Update portfolio projects from dashboard",
      path: dataPath,
      successMessage:
        "Perubahan tersimpan. GitHub Pages akan memperbarui portofolio setelah build selesai.",
      token,
      setBusy,
      setCommitUrl,
      setError,
      setNotice,
    });

  const publishPageContent = () => {
    if (!pageContent) {
      return;
    }
    return publishJson({
      content: pageContent,
      message: "Update portfolio page sections from dashboard",
      path: pageContentPath,
      successMessage:
        "Konten halaman tersimpan. GitHub Pages akan memperbarui semua section setelah build selesai.",
      token,
      setBusy,
      setCommitUrl,
      setError,
      setNotice,
    });
  };

  const patchContent = <K extends keyof SiteContent>(
    section: K,
    values: Partial<SiteContent[K]>
  ) => {
    setPageContent((current) => mergeSiteContent(current, section, values));
  };

  const disconnect = () => {
    setToken("");
    setTokenInput("");
    setProjects([]);
    setPageContent(null);
    setForm(null);
    setNotice("Token sudah dihapus dari sesi tab ini.");
    setError("");
  };

  return (
    <main className="admin-page">
      <header className="admin-header">
        <a className="admin-brand" href="/fikri-portfolio/">
          F. <span>FIKRI NAUFAL</span>
        </a>
        <span className="admin-kicker">PORTFOLIO CONTENT / CMS</span>
        {token && (
          <span className="admin-account">
            Repo terhubung · fikrinfl/fikri-portfolio
          </span>
        )}
      </header>
      <div className="admin-content">
        <div className="admin-heading">
          <p className="eyebrow">[ Dashboard pribadi ]</p>
          <h1>
            Kelola
            <br />
            <em>portofolio.</em>
          </h1>
          <p className="admin-intro">
            Ubah isi setiap bagian halaman utama dan kelola daftar proyek. Saat
            diterbitkan, perubahan masuk ke GitHub dan situs publik dibangun
            ulang otomatis.
          </p>
        </div>

        {token ? (
          <>
            <div
              aria-label="Jenis konten"
              className="admin-content-tabs"
              role="tablist"
            >
              <button
                aria-selected={activeTab === "projects"}
                className={
                  activeTab === "projects" ? "admin-tab active" : "admin-tab"
                }
                onClick={() => setActiveTab("projects")}
                role="tab"
                type="button"
              >
                Proyek
              </button>
              <button
                aria-selected={activeTab === "sections"}
                className={
                  activeTab === "sections" ? "admin-tab active" : "admin-tab"
                }
                onClick={() => setActiveTab("sections")}
                role="tab"
                type="button"
              >
                Section halaman
              </button>
            </div>

            {notice && (
              <p className="admin-notice" role="status">
                {notice}{" "}
                {commitUrl && (
                  <a href={commitUrl} rel="noreferrer" target="_blank">
                    Lihat commit ↗
                  </a>
                )}
              </p>
            )}
            {error && (
              <p className="admin-error" role="alert">
                {error}
              </p>
            )}

            <DashboardTabContent
              activeTab={activeTab}
              projects={
                <ProjectDashboardPanel
                  busy={busy}
                  deleteCandidate={deleteCandidate}
                  editingId={editingId}
                  form={form}
                  onCancelDelete={() => setDeleteCandidate(null)}
                  onCreate={openCreate}
                  onDelete={deleteProject}
                  onDisconnect={disconnect}
                  onEdit={openEdit}
                  onPublish={publishProjects}
                  onReload={reloadProjects}
                  onSave={saveForm}
                  onSetDeleteCandidate={setDeleteCandidate}
                  onSetForm={setForm}
                  projects={projects}
                />
              }
              sections={
                <PageContentDashboardPanel
                  busy={busy}
                  content={pageContent ?? defaultSiteContent}
                  onChange={patchContent}
                  onDisconnect={disconnect}
                  onPublish={publishPageContent}
                  onReload={reloadProjects}
                />
              }
            />
          </>
        ) : (
          <section aria-labelledby="connect-title" className="admin-connect">
            <p className="admin-step">01 / AKSES REPO</p>
            <h2 id="connect-title">Hubungkan GitHub</h2>
            <p>
              Buat fine-grained personal access token untuk repo{" "}
              <strong>fikrinfl/fikri-portfolio</strong> dengan izin{" "}
              <strong>Contents: Read and write</strong>. Token hanya dipakai di
              tab ini dan dikirim langsung ke api.github.com.
            </p>
            <a
              className="admin-token-link"
              href={tokenUrl}
              rel="noreferrer"
              target="_blank"
            >
              Buat token GitHub ↗
            </a>
            <form className="admin-login-form" onSubmit={connectGithub}>
              <label htmlFor="github-token">Fine-grained token</label>
              <input
                autoComplete="off"
                id="github-token"
                onChange={(event) => setTokenInput(event.target.value)}
                placeholder="github_pat_…"
                type="password"
                value={tokenInput}
              />
              <button
                className="admin-primary"
                disabled={busy || !tokenInput.trim()}
                type="submit"
              >
                {busy ? "Menghubungkan…" : "Hubungkan repo"}
              </button>
            </form>
            <p className="admin-security">
              Token tidak ditulis ke localStorage, cookie, atau source code.
              Menutup tab atau memuat ulang halaman akan memutus sesi.
            </p>
          </section>
        )}
      </div>
      <footer className="admin-footer">
        <a href="/fikri-portfolio/">← Kembali ke portofolio</a>
        <span>KONTEN PORTOFOLIO / FIKRI NAUFAL</span>
      </footer>
    </main>
  );
}
