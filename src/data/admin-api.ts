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
  login: string;
  avatar: string;
}
export interface DashboardData {
  projects: Project[];
  content: SiteContent;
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
    if (response.status === 401)
      throw new Error("Token tidak valid atau sudah kedaluwarsa.");
    if (response.status === 403 || response.status === 404)
      throw new Error(
        "Akses ditolak. Pastikan token memiliki akses repository fikrinfl/fikri-portfolio dan Contents: Read and write."
      );
    if (response.status === 409 || response.status === 422)
      throw new Error(
        "Konten berubah di GitHub. Muat ulang sebelum menerbitkan."
      );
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
  if (user.login.toLowerCase() !== "fikrinfl")
    throw new Error("Akun GitHub ini tidak memiliki akses dashboard.");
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
