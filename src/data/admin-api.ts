import type { Project } from "./projects";
import type { SiteContent } from "./site-content";

const api = `${import.meta.env.BASE_URL}api/admin/`;
export type ContentKind = "projects" | "sections";
export interface AdminUser {
  login: string;
  avatar: string;
}
export interface DashboardData {
  projects: Project[];
  content: SiteContent;
  revisions: Record<ContentKind, string>;
}
export const loginUrl = `${api}login`;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${api}${path}`, {
    credentials: "same-origin",
    ...init,
  });
  const result = (await response.json()) as T & { error?: string };
  if (!response.ok)
    throw new Error(result.error || "Dashboard tidak dapat diakses.");
  return result;
}
export const getAdminSession = () =>
  request<{ configured: boolean; user: AdminUser | null }>("session");
export const loadAdminContent = () => request<DashboardData>("content");
export const signOutAdmin = () =>
  request<{ ok: boolean }>("logout", { method: "POST" });
export const publishAdminContent = (
  kind: ContentKind,
  content: unknown,
  sha: string
) =>
  request<{ url: string; sha: string }>("content", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind, content, sha }),
  });
