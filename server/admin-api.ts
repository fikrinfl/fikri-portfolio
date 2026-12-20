import { createHash, randomBytes } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import type { Plugin } from "vite";

const repo = "fikrinfl/fikri-portfolio";
const ownerId = 32020448;
const basePath = "/fikri-portfolio/";
const apiPath = `${basePath}api/admin/`;
const sessionCookie = "portfolio_admin_session";
const stateCookie = "portfolio_admin_oauth";
const contentFiles = {
  projects: "src/data/projects.json",
  sections: "src/data/site-content.json",
} as const;
type ContentKind = keyof typeof contentFiles;
interface Session {
  accessToken: string;
  expiresAt: number;
  login: string;
  avatar: string;
}
interface LoginAttempt {
  expiresAt: number;
  verifier: string;
}
interface GithubFile {
  content: string;
  sha: string;
  encoding: string;
}

function cookie(req: IncomingMessage, name: string) {
  return req.headers.cookie
    ?.split(";")
    .map((entry) => entry.trim())
    .find((entry) => entry.startsWith(`${name}=`))
    ?.slice(name.length + 1);
}
function sessionHeader(
  name: string,
  value: string,
  maxAge: number,
  secure: boolean
) {
  return `${name}=${value}; Path=${basePath}; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure ? "; Secure" : ""}`;
}
function json(res: ServerResponse, status: number, data: unknown) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(data));
}
function redirect(res: ServerResponse, url: string) {
  res.writeHead(302, { Location: url, "Cache-Control": "no-store" });
  res.end();
}
async function readBody(req: IncomingMessage) {
  let text = "";
  for await (const chunk of req) {
    text += chunk;
    if (Buffer.byteLength(text) > 1_000_000)
      throw new Error("Konten terlalu besar.");
  }
  return JSON.parse(text) as unknown;
}
async function github<T>(
  path: string,
  accessToken: string,
  init: RequestInit = {}
) {
  const response = await fetch(`https://api.github.com/${path}`, {
    ...init,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${accessToken}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
      ...init.headers,
    },
  });
  if (!response.ok) {
    if (response.status === 401 || response.status === 403)
      throw new Error(
        "Akses GitHub berakhir atau izin repository belum tersedia. Masuk kembali."
      );
    if (response.status === 409 || response.status === 422)
      throw new Error("Repository berubah. Muat ulang konten lalu coba lagi.");
    throw new Error(`GitHub merespons ${response.status}.`);
  }
  return (await response.json()) as T;
}

export function createAdminHandler(config: {
  clientId?: string;
  clientSecret?: string;
  origin: string;
}) {
  const sessions = new Map<string, Session>();
  const attempts = new Map<string, LoginAttempt>();
  const configured = Boolean(config.clientId && config.clientSecret);
  const origin = new URL(config.origin).origin;
  const secure = origin.startsWith("https:");
  const callback = `${origin}${apiPath}callback`;
  const dashboard = `${origin}${basePath}admin/`;
  const getSession = (req: IncomingMessage) => {
    const id = cookie(req, sessionCookie);
    const session = id ? sessions.get(id) : undefined;
    if (!session || session.expiresAt <= Date.now()) {
      if (id) sessions.delete(id);
      return undefined;
    }
    return session;
  };
  return async (
    req: IncomingMessage,
    res: ServerResponse,
    next: () => void
  ) => {
    const url = new URL(req.url ?? "/", origin);
    if (!url.pathname.startsWith(apiPath)) {
      next();
      return;
    }
    const action = url.pathname.slice(apiPath.length);
    const method = req.method ?? "GET";
    if (method !== "GET" && req.headers.origin !== origin) {
      json(res, 403, { error: "Permintaan dari origin lain ditolak." });
      return;
    }
    try {
      if (action === "session" && method === "GET") {
        const session = getSession(req);
        json(res, 200, {
          configured,
          user: session
            ? { login: session.login, avatar: session.avatar }
            : null,
        });
        return;
      }
      if (action === "login" && method === "GET") {
        if (!configured) {
          redirect(res, `${dashboard}?auth=setup`);
          return;
        }
        for (const [key, attempt] of attempts) {
          if (attempt.expiresAt <= Date.now()) attempts.delete(key);
        }
        for (const [key, session] of sessions) {
          if (session.expiresAt <= Date.now()) sessions.delete(key);
        }
        const state = randomBytes(32).toString("base64url");
        const verifier = randomBytes(32).toString("base64url");
        attempts.set(state, {
          verifier,
          expiresAt: Date.now() + 10 * 60 * 1000,
        });
        res.setHeader(
          "Set-Cookie",
          sessionHeader(stateCookie, state, 600, secure)
        );
        const authorize = new URL("https://github.com/login/oauth/authorize");
        authorize.search = new URLSearchParams({
          client_id: config.clientId!,
          redirect_uri: callback,
          state,
          code_challenge: createHash("sha256")
            .update(verifier)
            .digest("base64url"),
          code_challenge_method: "S256",
        }).toString();
        redirect(res, authorize.toString());
        return;
      }
      if (action === "callback" && method === "GET") {
        const state = url.searchParams.get("state");
        const code = url.searchParams.get("code");
        const attempt = state ? attempts.get(state) : undefined;
        if (state) attempts.delete(state);
        res.setHeader("Set-Cookie", sessionHeader(stateCookie, "", 0, secure));
        if (
          !configured ||
          !code ||
          !state ||
          state !== cookie(req, stateCookie) ||
          !attempt ||
          attempt.expiresAt <= Date.now()
        ) {
          redirect(res, `${dashboard}?auth=invalid`);
          return;
        }
        const tokenResponse = await fetch(
          "https://github.com/login/oauth/access_token",
          {
            method: "POST",
            headers: {
              Accept: "application/json",
              "Content-Type": "application/x-www-form-urlencoded",
            },
            body: new URLSearchParams({
              client_id: config.clientId!,
              client_secret: config.clientSecret!,
              code,
              redirect_uri: callback,
              code_verifier: attempt.verifier,
            }),
          }
        );
        const token = (await tokenResponse.json()) as {
          access_token?: string;
          expires_in?: number;
        };
        if (!tokenResponse.ok || !token.access_token) {
          redirect(res, `${dashboard}?auth=invalid`);
          return;
        }
        const user = await github<{
          id: number;
          login: string;
          avatar_url: string;
        }>("user", token.access_token);
        if (user.id !== ownerId) {
          redirect(res, `${dashboard}?auth=denied`);
          return;
        }
        // Verify the installation can reach the two portfolio data files before opening the session.
        await github<GithubFile>(
          `repos/${repo}/contents/${contentFiles.sections}?ref=main`,
          token.access_token
        );
        const id = randomBytes(32).toString("base64url");
        const expires = Math.min(token.expires_in ?? 28_800, 28_800);
        sessions.set(id, {
          accessToken: token.access_token,
          expiresAt: Date.now() + expires * 1000,
          login: user.login,
          avatar: user.avatar_url,
        });
        const previous = cookie(req, sessionCookie);
        if (previous) sessions.delete(previous);
        res.setHeader("Set-Cookie", [
          sessionHeader(stateCookie, "", 0, secure),
          sessionHeader(sessionCookie, id, expires, secure),
        ]);
        redirect(res, dashboard);
        return;
      }
      if (action === "logout" && method === "POST") {
        const id = cookie(req, sessionCookie);
        if (id) sessions.delete(id);
        res.setHeader(
          "Set-Cookie",
          sessionHeader(sessionCookie, "", 0, secure)
        );
        json(res, 200, { ok: true });
        return;
      }
      const session = getSession(req);
      if (!session) {
        json(res, 401, { error: "Masuk dengan GitHub terlebih dulu." });
        return;
      }
      if (action === "content" && method === "GET") {
        const [projects, sections] = await Promise.all(
          Object.values(contentFiles).map((path) =>
            github<GithubFile>(
              `repos/${repo}/contents/${path}?ref=main`,
              session.accessToken
            )
          )
        );
        const decode = (file: GithubFile) =>
          JSON.parse(Buffer.from(file.content, "base64").toString("utf8"));
        json(res, 200, {
          projects: decode(projects),
          content: decode(sections),
          revisions: { projects: projects.sha, sections: sections.sha },
        });
        return;
      }
      if (action === "content" && method === "PUT") {
        const body = (await readBody(req)) as {
          kind?: ContentKind;
          content?: unknown;
          sha?: string;
        };
        if (
          !(body.kind === "projects" || body.kind === "sections") ||
          typeof body.sha !== "string" ||
          !/^[0-9a-f]{40}$/u.test(body.sha) ||
          (body.kind === "projects"
            ? !Array.isArray(body.content)
            : !body.content ||
              typeof body.content !== "object" ||
              Array.isArray(body.content))
        ) {
          json(res, 400, { error: "Data atau versi konten tidak valid." });
          return;
        }
        const path = contentFiles[body.kind];
        const current = await github<GithubFile>(
          `repos/${repo}/contents/${path}?ref=main`,
          session.accessToken
        );
        if (current.sha !== body.sha) {
          json(res, 409, {
            error: "Konten berubah di GitHub. Muat ulang sebelum menerbitkan.",
          });
          return;
        }
        const saved = await github<{
          commit: { html_url: string };
          content: { sha: string };
        }>(`repos/${repo}/contents/${path}`, session.accessToken, {
          method: "PUT",
          body: JSON.stringify({
            message: `Update portfolio ${body.kind} from dashboard`,
            branch: "main",
            sha: body.sha,
            content: Buffer.from(
              `${JSON.stringify(body.content, null, 2)}\n`
            ).toString("base64"),
          }),
        });
        json(res, 200, { url: saved.commit.html_url, sha: saved.content.sha });
        return;
      }
      json(res, 404, { error: "Endpoint tidak ditemukan." });
    } catch (error) {
      if (action === "callback") {
        redirect(res, `${dashboard}?auth=invalid`);
        return;
      }
      json(res, 400, {
        error:
          error instanceof Error
            ? error.message
            : "Terjadi kesalahan pada dashboard.",
      });
    }
  };
}

export function adminApiPlugin(config: {
  clientId?: string;
  clientSecret?: string;
  origin: string;
}): Plugin {
  const handler = createAdminHandler(config);
  return {
    name: "portfolio-admin-api",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        void handler(req, res, next);
      });
    },
  };
}
