import type { Project } from "./projects";
import type { SiteContent } from "./site-content";

const formats = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
  ["image/avif", "avif"],
  ["video/mp4", "mp4"],
  ["video/webm", "webm"],
]);
export const imageFormats = [...formats.keys()]
  .filter((t) => t.startsWith("image/"))
  .join(",");
export const coverFormats = [...formats.keys()].join(",");

export function stageFiles(files: File[], allowVideo = false) {
  for (const file of files) {
    if (
      !formats.has(file.type) ||
      (!allowVideo && file.type.startsWith("video/"))
    ) {
      throw new Error("Format file tidak didukung.");
    }
    if (!file.size || file.size > 25 * 1024 * 1024) {
      throw new Error("Pilih file yang tidak kosong, maksimal 25 MB per file.");
    }
  }
  return files.map((file) => URL.createObjectURL(file));
}

function mapImages(projects: Project[], map: (src: string) => string) {
  return projects.map((p) => ({
    ...p,
    image: p.image && map(p.image),
    media: p.media?.map((m) => ({ ...m, image: m.image && map(m.image) })),
  }));
}

export async function prepareUploads(projects: Project[]) {
  const files = new Map<string, Blob>();
  const paths = new Map<string, string>();
  mapImages(projects, (src) => {
    if (src.startsWith("blob:")) {
      paths.set(src, "");
    }
    return src;
  });
  for (const src of paths.keys()) {
    // biome-ignore lint/performance/noAwaitInLoops: Keep only one upload in transit.
    const blob = await (await fetch(src)).blob();
    const ext = formats.get(blob.type);
    if (!ext) {
      throw new Error("Unggah kembali media yang tidak dapat dibaca.");
    }
    const path = `assets/uploads/${crypto.randomUUID()}.${ext}`;
    paths.set(src, path);
    files.set(path, blob);
  }
  return {
    projects: mapImages(projects, (src) => paths.get(src) ?? src),
    files,
  };
}

type Draft = Awaited<ReturnType<typeof prepareUploads>> & {
  content: SiteContent;
};
const draftKey = "portfolio-editor-preview-v1";
const draftId = `${draftKey}-id`;
function draftStore(key: string, draft?: Draft) {
  return new Promise<Draft | undefined>((resolve, reject) => {
    const db = indexedDB.open("portfolio-preview", 1);
    db.onupgradeneeded = () => db.result.createObjectStore("drafts");
    db.onerror = () => reject(db.error);
    db.onsuccess = () => {
      const tx = db.result.transaction(
        "drafts",
        draft ? "readwrite" : "readonly"
      );
      const store = tx.objectStore("drafts");
      const request = draft ? store.put(draft, key) : store.get(key);
      tx.oncomplete = () => resolve(draft ?? request.result);
      tx.onabort = () => reject(tx.error);
      db.result.close();
    };
  });
}
export async function savePreview(content: SiteContent, projects: Project[]) {
  const key = sessionStorage.getItem(draftId) ?? crypto.randomUUID();
  await draftStore(key, { content, ...(await prepareUploads(projects)) });
  sessionStorage.setItem(draftId, key);
}
export async function readPreview() {
  const key = sessionStorage.getItem(draftId);
  if (!key) {
    return JSON.parse(sessionStorage.getItem(draftKey) ?? "null") as Pick<
      Draft,
      "content" | "projects"
    > | null;
  }
  const draft = await draftStore(key);
  if (!draft) {
    return null;
  }
  const urls = new Map(
    [...draft.files].map(([path, file]) => [path, URL.createObjectURL(file)])
  );
  return {
    content: draft.content,
    projects: mapImages(draft.projects, (src) => urls.get(src) ?? src),
  };
}
