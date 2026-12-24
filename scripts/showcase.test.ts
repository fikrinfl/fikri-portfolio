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

test("gallery accepts public media links and keeps unrelated publication links separate", () => {
  const drive = socialPreview(
    "https://drive.google.com/file/d/abc_123/view?resourcekey=abc"
  );
  assert.equal(
    drive?.image,
    "https://drive.google.com/thumbnail?id=abc_123&sz=w1600&resourcekey=abc"
  );
  assert.equal(
    socialPreview("https://drive.google.com/open?id=xyz")?.name,
    "Google Drive"
  );
  assert.equal(socialPreview("https://vimeo.com/3456")?.name, "Vimeo");
  assert.equal(
    socialPreview("https://www.tiktok.com/@sample/video/123")?.name,
    "TikTok"
  );
  assert.equal(socialPreview("https://vm.tiktok.com/test/")?.name, "TikTok");
  assert.equal(
    socialPreview("https://x.com/sample/status/123/photo/1")?.name,
    "X"
  );
  const video = "https://example.org/clip.mp4?size=large";
  assert.equal(socialPreview(video)?.video, video);
  const photo = "https://example.org/photo.webp";
  assert.equal(socialPreview(photo)?.image, photo);
  assert.equal(socialPreview("https://example.org/post"), undefined);
  assert.equal(
    socialPreview("https://example.org/post", true)?.href,
    "https://example.org/post"
  );
  assert.equal(socialPreview("javascript:alert(1)", true), undefined);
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
