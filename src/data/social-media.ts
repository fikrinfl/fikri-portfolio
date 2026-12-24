import type { Project } from "./projects";

export interface MediaPreview {
  embed?: string;
  endpoint?: string;
  href: string;
  image?: string;
  name: string;
  video?: string;
}

const hostPrefix = /^(?:www|m)\./u;
const youtubeId = /^[\w-]{11}$/u;
const instagramPost = /^\/(?<kind>p|reel|reels|tv)\/(?<code>[\w-]+)\/?$/u;
const driveFile = /^\/file\/(?:u\/\d+\/)?d\/(?<id>[\w-]+)(?:\/|$)/u;
const driveId = /^[\w-]+$/u;
const vimeoVideo = /^\/(?:video\/)?\d+(?:\/[a-z0-9]+)?\/?$/iu;
const tiktokVideo = /^\/@[^/]+\/(?:video|photo)\/\d+\/?$/u;
const xPost = /^\/(?:[\w]+|i\/web)\/status\/\d+(?:\/.*)?$/u;
const imageFile = /\.(?:png|jpe?g|webp|avif|gif|svg)$/iu;
const videoFile = /\.(?:mp4|webm|mov|m4v|ogv)$/iu;

function youtube(url: URL, host: string): MediaPreview | undefined {
  const [, type, slug] = url.pathname.split("/");
  let id: string | null = null;
  if (host === "youtu.be") {
    id = type;
  }
  if (type === "watch") {
    id = url.searchParams.get("v");
  }
  if (["shorts", "embed", "live"].includes(type)) {
    id = slug;
  }
  if (id && youtubeId.test(id)) {
    return {
      href: url.href,
      name: "YouTube",
      embed: `https://www.youtube-nocookie.com/embed/${id}`,
      image: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    };
  }
}

function drive(url: URL): MediaPreview | undefined {
  const id =
    driveFile.exec(url.pathname)?.groups?.id ??
    (["/open", "/uc", "/thumbnail"].includes(url.pathname)
      ? url.searchParams.get("id")
      : null);
  if (!(id && driveId.test(id))) {
    return;
  }
  const thumbnail = new URL("https://drive.google.com/thumbnail");
  thumbnail.searchParams.set("id", id);
  thumbnail.searchParams.set("sz", "w1600");
  const key = url.searchParams.get("resourcekey");
  if (key) {
    thumbnail.searchParams.set("resourcekey", key);
  }
  const embed = new URL(`https://drive.google.com/file/d/${id}/preview`);
  if (key) {
    embed.searchParams.set("resourcekey", key);
  }
  return {
    href: url.href,
    name: "Google Drive",
    image: thumbnail.href,
    embed: embed.href,
  };
}

function instagram(url: URL): MediaPreview | undefined {
  const post = instagramPost.exec(url.pathname)?.groups;
  if (!post) {
    return;
  }
  const kind = post.kind === "reels" ? "reel" : post.kind;
  return {
    href: `https://www.instagram.com/${kind}/${post.code}/`,
    name: "Instagram",
    embed: `https://www.instagram.com/${kind}/${post.code}/embed/`,
    image: `https://www.instagram.com/p/${post.code}/media/?size=l`,
  };
}

function platformPreview(url: URL, host: string): MediaPreview | undefined {
  const { href } = url;
  if (["youtube.com", "youtu.be", "youtube-nocookie.com"].includes(host)) {
    return youtube(url, host);
  }
  if (host === "instagram.com") {
    return instagram(url);
  }
  if (host === "drive.google.com") {
    return drive(url);
  }
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    if (!vimeoVideo.test(url.pathname)) {
      return;
    }
    return {
      href,
      name: "Vimeo",
      embed: `https://player.vimeo.com/video/${url.pathname.split("/").filter(Boolean).pop()}`,
      endpoint: `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(href)}`,
    };
  }
  if (host === "tiktok.com" && tiktokVideo.test(url.pathname)) {
    return {
      href,
      name: "TikTok",
      embed: `https://www.tiktok.com/player/v1/${url.pathname.split("/").filter(Boolean).pop()}`,
      endpoint: `https://www.tiktok.com/oembed?url=${encodeURIComponent(href)}`,
    };
  }
  if (
    ["vm.tiktok.com", "vt.tiktok.com"].includes(host) ||
    (host === "tiktok.com" && url.pathname.startsWith("/t/"))
  ) {
    return { href, name: "TikTok" };
  }
  if (host === "x.com" || host === "twitter.com") {
    if (xPost.test(url.pathname)) {
      const [, , , id] = url.pathname.split("/");
      return {
        href,
        name: "X",
        embed: `https://platform.twitter.com/embed/Tweet.html?id=${id}`,
      };
    }
    return;
  }
  if (imageFile.test(url.pathname)) {
    return { href, name: host, image: href };
  }
  if (videoFile.test(url.pathname)) {
    return { href, name: host, video: href };
  }
}

export function socialPreview(
  value?: string,
  allowOther = false
): MediaPreview | undefined {
  if (!(value && URL.canParse(value))) {
    return;
  }
  const url = new URL(value);
  if (
    url.username ||
    url.password ||
    !["https:", "http:"].includes(url.protocol)
  ) {
    return;
  }
  const host = url.hostname.replace(hostPrefix, "");
  const preview = platformPreview(url, host);
  if (preview) {
    return preview;
  }
  if (!allowOther || url.protocol !== "https:" || !host.includes(".")) {
    return;
  }
  return { href: url.href, name: host };
}

export function galleryItems(project: Project) {
  return (
    project.media ??
    (project.links ?? [])
      .filter((link) => socialPreview(link.url))
      .map((link) => ({ url: link.url, alt: link.label }))
  );
}
