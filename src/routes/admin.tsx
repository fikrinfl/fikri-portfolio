import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import type { Project } from "../data/projects";

export const Route = createFileRoute("/admin")({ component: Admin });

const apiRoot = "https://api.github.com";
const repoPath = "repos/fikrinfl/fikri-portfolio";
const dataPath = "src/data/projects.json";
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

interface ProjectForm {
  category: string;
  featured: boolean;
  id: string;
  image: string;
  links: string;
  photos: string;
  role: string;
  short: string;
  tags: string;
  title: string;
  work: string;
  year: string;
}

interface GithubFile {
  content: string;
  sha: string;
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
  const [projects, setProjects] = useState<Project[]>([]);
  const [form, setForm] = useState<ProjectForm | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [commitUrl, setCommitUrl] = useState("");
  const [deleteCandidate, setDeleteCandidate] = useState<Project | null>(null);

  const loadProjects = async (accessToken: string) => {
    const file = await githubRequest<GithubFile>(
      `${repoPath}/contents/${dataPath}?ref=main`,
      accessToken
    );
    return {
      projects: JSON.parse(decodeContent(file.content)) as Project[],
      sha: file.sha,
    };
  };

  const connectGithub = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const candidate = tokenInput.trim();
    if (!candidate) {
      return;
    }
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const loaded = await loadProjects(candidate);
      setToken(candidate);
      setProjects(loaded.projects);
      setNotice(`${loaded.projects.length} proyek berhasil dimuat dari repo.`);
      setTokenInput("");
    } catch (cause) {
      setError(messageFromError(cause));
    } finally {
      setBusy(false);
    }
  };

  const reloadProjects = async () => {
    setBusy(true);
    setError("");
    try {
      const loaded = await loadProjects(token);
      setProjects(loaded.projects);
      setNotice("Data terbaru dari repo sudah dimuat.");
    } catch (cause) {
      setError(messageFromError(cause));
    } finally {
      setBusy(false);
    }
  };

  const publishProjects = async () => {
    setBusy(true);
    setError("");
    setNotice("");
    setCommitUrl("");
    try {
      const current = await githubRequest<GithubFile>(
        `${repoPath}/contents/${dataPath}?ref=main`,
        token
      );
      const response = await githubRequest<{ commit: { html_url: string } }>(
        `${repoPath}/contents/${dataPath}`,
        token,
        {
          method: "PUT",
          body: JSON.stringify({
            message: "Update portfolio projects from dashboard",
            content: encodeContent(`${JSON.stringify(projects, null, 2)}\n`),
            sha: current.sha,
            branch: "main",
          }),
          headers: { "Content-Type": "application/json" },
        }
      );
      setCommitUrl(response.commit.html_url);
      setNotice(
        "Perubahan tersimpan. GitHub Pages akan memperbarui portofolio setelah build selesai."
      );
    } catch (cause) {
      setError(messageFromError(cause));
    } finally {
      setBusy(false);
    }
  };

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

  const disconnect = () => {
    setToken("");
    setTokenInput("");
    setProjects([]);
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
            <em>karya.</em>
          </h1>
          <p className="admin-intro">
            Tambah, ubah, dan hapus proyek. Saat diterbitkan, data masuk ke
            GitHub dan situs publik dibangun ulang otomatis.
          </p>
        </div>

        {token ? (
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
                  onClick={reloadProjects}
                  type="button"
                >
                  Muat ulang
                </button>
                <button
                  className="admin-secondary"
                  onClick={openCreate}
                  type="button"
                >
                  + Tambah proyek
                </button>
                <button
                  className="admin-primary"
                  disabled={busy}
                  onClick={publishProjects}
                  type="button"
                >
                  {busy ? "Menyimpan…" : "Terbitkan perubahan"}
                </button>
                <button
                  aria-label="Putuskan koneksi GitHub"
                  className="admin-disconnect"
                  onClick={disconnect}
                  type="button"
                >
                  Keluar
                </button>
              </div>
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

            {form && (
              <form className="project-form" onSubmit={saveForm}>
                <div className="form-heading">
                  <div>
                    <p className="admin-step">
                      {editingId ? "UBAH PROYEK" : "PROYEK BARU"}
                    </p>
                    <h3>
                      {editingId ? "Edit detail karya" : "Tambahkan karya"}
                    </h3>
                  </div>
                  <button
                    aria-label="Tutup formulir"
                    className="admin-disconnect"
                    onClick={() => setForm(null)}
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
                        setForm({ ...form, title: event.target.value })
                      }
                      required
                      value={form.title}
                    />
                  </label>
                  <label>
                    Nama pendek di kartu
                    <input
                      onChange={(event) =>
                        setForm({ ...form, short: event.target.value })
                      }
                      placeholder="Opsional"
                      value={form.short}
                    />
                  </label>
                  <label>
                    Tahun
                    <input
                      onChange={(event) =>
                        setForm({ ...form, year: event.target.value })
                      }
                      value={form.year}
                    />
                  </label>
                  <label>
                    Kategori
                    <input
                      onChange={(event) =>
                        setForm({ ...form, category: event.target.value })
                      }
                      required
                      value={form.category}
                    />
                  </label>
                  <label className="form-span">
                    Peran / kredit
                    <input
                      onChange={(event) =>
                        setForm({ ...form, role: event.target.value })
                      }
                      required
                      value={form.role}
                    />
                  </label>
                  <label className="form-span">
                    Cerita proyek
                    <textarea
                      onChange={(event) =>
                        setForm({ ...form, work: event.target.value })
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
                        setForm({ ...form, tags: event.target.value })
                      }
                      placeholder="video, motion, design, photo"
                      value={form.tags}
                    />
                  </label>
                  <label>
                    Path gambar
                    <input
                      onChange={(event) =>
                        setForm({ ...form, image: event.target.value })
                      }
                      placeholder="assets/nama-file.jpg"
                      value={form.image}
                    />
                  </label>
                  <label className="form-span">
                    Tautan — JSON array
                    <textarea
                      onChange={(event) =>
                        setForm({ ...form, links: event.target.value })
                      }
                      rows={4}
                      value={form.links}
                    />
                  </label>
                  <label className="form-span">
                    Liputan foto — JSON array
                    <textarea
                      onChange={(event) =>
                        setForm({ ...form, photos: event.target.value })
                      }
                      rows={5}
                      value={form.photos}
                    />
                  </label>
                  <label className="form-check">
                    <input
                      checked={form.featured}
                      onChange={(event) =>
                        setForm({ ...form, featured: event.target.checked })
                      }
                      type="checkbox"
                    />{" "}
                    Tandai sebagai pilihan
                  </label>
                </div>
                <div className="form-footer">
                  <button
                    className="admin-secondary"
                    onClick={() => setForm(null)}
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
                    Proyek dihapus dari draf dashboard. Perubahan baru masuk
                    repo setelah diterbitkan.
                  </p>
                </div>
                <div className="admin-project-actions">
                  <button
                    className="admin-secondary"
                    onClick={() => setDeleteCandidate(null)}
                    type="button"
                  >
                    Batal
                  </button>
                  <button
                    className="admin-delete"
                    onClick={deleteProject}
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
                  </div>
                  <div className="admin-project-actions">
                    <button
                      className="admin-secondary"
                      onClick={() => openEdit(project)}
                      type="button"
                    >
                      Edit
                    </button>
                    <button
                      className="admin-delete"
                      onClick={() => setDeleteCandidate(project)}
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
                Simpan ke draf terlebih dulu, lalu terbitkan untuk mengirim
                semua perubahan ke repo.
              </p>
              <button
                className="admin-primary"
                disabled={busy}
                onClick={publishProjects}
                type="button"
              >
                Terbitkan perubahan
              </button>
            </div>
          </section>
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
        <span>DATA PROYEK / FIKRI NAUFAL</span>
      </footer>
    </main>
  );
}
