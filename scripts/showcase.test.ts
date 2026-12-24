import assert from "node:assert/strict";
import { test } from "node:test";
import { publishProjects } from "../src/data/admin-api.ts";
import { projects } from "../src/data/projects.ts";
import { socialPreview } from "../src/data/social-media.ts";
import { prepareUploads, stageFiles } from "../src/data/uploads.ts";

test("supported social post formats resolve to thumbnails", () => {
  for (const value of [
    "https://youtu.be/abcdefghijk?t=2",
    "https://www.youtube.com/watch?v=abcdefghijk",
    "https://youtube.com/shorts/abcdefghijk",
    "https://m.youtube.com/embed/abcdefghijk",
  ]) {
    assert.equal(
      socialPreview(value)?.image,
      "https://i.ytimg.com/vi/abcdefghijk/hqdefault.jpg"
    );
  }
  for (const kind of ["p", "reel", "reels", "tv"]) {
    assert.equal(
      socialPreview(`https://www.instagram.com/${kind}/ABC_123/?igsh=abc`)
        ?.image,
      "https://www.instagram.com/p/ABC_123/media/?size=l"
    );
  }
  for (const url of [
    "https://instagram.com/profile/",
    "https://youtube.com.example.com/watch?v=abcdefghijk",
    "https://youtu.be/",
    "javascript:alert(1)",
    "not a URL",
  ]) {
    assert.equal(socialPreview(url), undefined);
  }
});

test("project JSON points to distinct upload paths and never stores preview URLs", async () => {
  const video = new File(["video"], "cover.webm", { type: "video/webm" });
  const photo = new File(["photo"], "poster.png", { type: "image/png" });
  assert.throws(() => stageFiles([video]));
  const [cover, image] = stageFiles([video, photo], true);
  try {
    const draft = [
      {
        ...projects[0],
        video: true,
        image: cover,
        media: [{ image }, { image, url: "https://youtu.be/abcdefghijk" }],
      },
    ];
    const upload = await prepareUploads(draft);
    const [saved] = upload.projects;
    assert.equal(upload.files.size, 2);
    assert.equal(upload.files.get(saved.image ?? "")?.type, video.type);
    assert.equal(
      upload.files.get(saved.media?.[0].image ?? "")?.type,
      photo.type
    );
    assert.equal(saved.media?.[0].image, saved.media?.[1].image);
    assert.equal(JSON.stringify(saved).includes("blob:"), false);
    assert.equal(draft[0].image, cover);
  } finally {
    URL.revokeObjectURL(cover);
    URL.revokeObjectURL(image);
  }
});

const revisionError = /berubah di GitHub/u;

test("a stale revision stops publication before uploading any file", async () => {
  const original = globalThis.fetch;
  try {
    globalThis.fetch = (input, init) => {
      assert.equal(init?.method, undefined);
      return Promise.resolve(
        Response.json({
          sha: String(input).endsWith("/commits/main") ? "head" : "changed",
        })
      );
    };
    const files = new Map([["assets/uploads/test.png", new Blob(["image"])]]);
    await assert.rejects(
      publishProjects("test", projects, "old", files),
      revisionError
    );
  } finally {
    globalThis.fetch = original;
  }
});
