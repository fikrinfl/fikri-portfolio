import type { Project } from "./projects";

const hostPrefix = /^(?:www|m)\./u;
const youtubeId = /^[\w-]{11}$/u;
const instagramPost = /^\/(?<kind>p|reel|reels|tv)\/(?<code>[\w-]+)\/?$/u;

export function socialPreview(value?: string) {
  if (!(value && URL.canParse(value))) {
    return;
  }
  const url = new URL(value);
  if (
    !["https:", "http:"].includes(url.protocol) ||
    url.username ||
    url.password
  ) {
    return;
  }
  const host = url.hostname.replace(hostPrefix, "");
  const [, type, slug] = url.pathname.split("/");
  if (host === "instagram.com") {
    const post = instagramPost.exec(url.pathname);
    if (!post?.groups) {
      return;
    }
    const href = `https://www.instagram.com/${post.groups.kind === "reels" ? "reel" : post.groups.kind}/${post.groups.code}/`;
    return {
      href,
      name: "Instagram",
      image: `https://www.instagram.com/p/${post.groups.code}/media/?size=l`,
    };
  }
  let id: string | null = null;
  if (host === "youtu.be") {
    id = type;
  }
  if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (type === "watch") {
      id = url.searchParams.get("v");
    }
    if (["shorts", "embed", "live"].includes(type)) {
      id = slug;
    }
  }
  if (id && youtubeId.test(id)) {
    return {
      href: url.href,
      name: "YouTube",
      image: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    };
  }
}

export function galleryItems(project: Project) {
  return (
    project.media ??
    (project.links ?? [])
      .filter((link) => socialPreview(link.url))
      .map((link) => ({ url: link.url, alt: link.label }))
  );
}
