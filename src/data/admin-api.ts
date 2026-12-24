import type { Project } from "./projects";
import type { SiteContent } from "./site-content";

const api = "https://api.github.com/";
const repo = "repos/fikrinfl/fikri-portfolio";
const paths = {
  projects: "src/data/projects.json",
  sections: "src/data/site-content.json",
};
export type ContentKind = keyof typeof paths;
export interface AdminUser {
  avatar: string;
  login: string;
}
export interface DashboardData {
  content: SiteContent;
  projects: Project[];
  revisions: Record<ContentKind, string>;
}

async function request<T>(
  token: string,
  path: string,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(`${api}${path}`, {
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
    if (response.status === 401) {
      throw new Error("Token tidak valid atau sudah kedaluwarsa.");
    }
    if (response.status === 403 || response.status === 404) {
      throw new Error(
        "Akses ditolak. Pastikan token memiliki akses repository fikrinfl/fikri-portfolio dan Contents: Read and write."
      );
    }
    if (response.status === 409 || response.status === 422) {
      throw new Error(
        "Konten berubah di GitHub. Muat ulang sebelum menerbitkan."
      );
    }
    throw new Error(result.message || `GitHub merespons ${response.status}.`);
  }
  return result;
}
interface GithubFile {
  content: string;
  sha: string;
}
function decode(content: string) {
  return JSON.parse(
    new TextDecoder().decode(
      Uint8Array.from(atob(content.replaceAll("\n", "")), (c) =>
        c.charCodeAt(0)
      )
    )
  );
}
function encode(content: unknown) {
  const bytes = new TextEncoder().encode(
    `${JSON.stringify(content, null, 2)}\n`
  );
  return btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""));
}
export async function authenticateAdmin(token: string): Promise<AdminUser> {
  const user = await request<{ login: string; avatar_url: string }>(
    token,
    "user"
  );
  if (user.login.toLowerCase() !== "fikrinfl") {
    throw new Error("Akun GitHub ini tidak memiliki akses dashboard.");
  }
  return { login: user.login, avatar: user.avatar_url };
}
export async function loadAdminContent(token: string): Promise<DashboardData> {
  const [projects, sections] = await Promise.all([
    request<GithubFile>(token, `${repo}/contents/${paths.projects}?ref=main`),
    request<GithubFile>(token, `${repo}/contents/${paths.sections}?ref=main`),
  ]);
  return {
    projects: decode(projects.content),
    content: decode(sections.content),
    revisions: { projects: projects.sha, sections: sections.sha },
  };
}
export async function publishAdminContent(
  token: string,
  kind: ContentKind,
  content: unknown,
  sha: string
) {
  const result = await request<{
    content: { sha: string };
    commit: { html_url: string };
  }>(token, `${repo}/contents/${paths[kind]}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: `Update portfolio ${kind} from dashboard`,
      content: encode(content),
      sha,
      branch: "main",
    }),
  });
  return { url: result.commit.html_url, sha: result.content.sha };
}

// Keep uploaded media and the JSON that references it in one fast-forward commit.
export async function publishProjects(
  token: string,
  projects: Project[],
  revision: string,
  files: Map<string, Blob>
) {
  if (!files.size) {
    return publishAdminContent(token, "projects", projects, revision);
  }
  const git = `${repo}/git`;
  const head = await request<{
    sha: string;
    commit: { tree: { sha: string } };
  }>(token, `${repo}/commits/main`);
  const current = await request<GithubFile>(
    token,
    `${repo}/contents/${paths.projects}?ref=${head.sha}`
  );
  if (current.sha !== revision) {
    throw new Error(
      "Proyek berubah di GitHub. Muat ulang sebelum menerbitkan."
    );
  }
  function post(path: string, body: unknown) {
    return request<{ sha: string; html_url: string }>(token, `${git}/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  }
  const tree: { path: string; mode: string; type: string; sha: string }[] = [];
  for (const [path, file] of files) {
    // biome-ignore lint/performance/noAwaitInLoops: Encode one file at a time to bound memory for video uploads.
    const content = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(reader.error);
      reader.onload = () => resolve(String(reader.result).split(",")[1]);
      reader.readAsDataURL(file);
    });
    const blob = await post("blobs", { encoding: "base64", content });
    tree.push({
      path: `public/${path}`,
      mode: "100644",
      type: "blob",
      sha: blob.sha,
    });
  }
  const data = await post("blobs", {
    encoding: "base64",
    content: encode(projects),
  });
  tree.push({
    path: paths.projects,
    mode: "100644",
    type: "blob",
    sha: data.sha,
  });
  const next = await post("trees", { base_tree: head.commit.tree.sha, tree });
  const commit = await post("commits", {
    message: "Update showcase projects and media",
    parents: [head.sha],
    tree: next.sha,
  });
  await request(token, `${git}/refs/heads/main`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sha: commit.sha, force: false }),
  });
  return { url: commit.html_url, sha: data.sha };
}
