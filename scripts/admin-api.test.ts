import assert from "node:assert/strict";
import { test } from "node:test";
import { authenticateAdmin, loadAdminContent, publishAdminContent } from "../src/data/admin-api.ts";

const token = "test-token";
const json = (value: unknown, status = 200) => new Response(JSON.stringify(value), { status });

test("token login, content loading, and publish", async () => {
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async (input, init) => {
      assert.equal(new Headers(init?.headers).get("Authorization"), `Bearer ${token}`);
      const url = String(input);
      if (url.endsWith("/user")) return json({ login: "fikrinfl", avatar_url: "avatar" });
      if (init?.method === "PUT") {
        const body = JSON.parse(String(init.body));
        assert.equal(body.sha, "sections-sha");
        assert.equal(JSON.parse(Buffer.from(body.content, "base64").toString()).title, "Karya é");
        return json({ content: { sha: "new-sha" }, commit: { html_url: "commit-url" } });
      }
      const projects = url.includes("projects.json");
      return json({ content: Buffer.from(JSON.stringify(projects ? [] : { title: "Karya é" })).toString("base64"), sha: projects ? "projects-sha" : "sections-sha" });
    };
    assert.equal((await authenticateAdmin(token)).login, "fikrinfl");
    const data = await loadAdminContent(token);
    assert.equal(data.revisions.projects, "projects-sha");
    assert.deepEqual(await publishAdminContent(token, "sections", data.content, data.revisions.sections), { sha: "new-sha", url: "commit-url" });
    globalThis.fetch = async () => json({ message: "Bad credentials" }, 401);
    await assert.rejects(authenticateAdmin(token), /Token tidak valid/);
    globalThis.fetch = async () => json({ login: "other" });
    await assert.rejects(authenticateAdmin(token), /tidak memiliki akses/);
    globalThis.fetch = async () => json({}, 403);
    await assert.rejects(loadAdminContent(token), /Akses ditolak/);
  } finally { globalThis.fetch = original; }
});
