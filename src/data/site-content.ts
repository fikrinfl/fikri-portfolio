import pageContent from "./site-content.json" with { type: "json" };

export const sectionIds = [
  "header",
  "hero",
  "intro",
  "featured",
  "work",
  "journal",
  "about",
  "contact",
  "footer",
] as const;
export type SectionId = (typeof sectionIds)[number];

export const sectionLabels: Record<SectionId, string> = {
  header: "Navigasi",
  hero: "Beranda",
  intro: "Bidang kerja",
  featured: "Proyek unggulan",
  work: "Indeks karya",
  journal: "Liputan jurnalistik",
  about: "Tentang saya",
  contact: "Kontak",
  footer: "Footer",
};

export interface SectionAppearance {
  background: string;
  heading: string;
  text: string;
  muted: string;
  accent: string;
}

export interface SiteContent {
  about: {
    description: string;
    eyebrow: string;
    facts: Array<{ label: string; lines: string[] }>;
    title: string[];
  };
  appearance: Record<SectionId, SectionAppearance>;
  contact: {
    eyebrow: string;
    socialLabel: string;
    socials: Array<{ label: string; url: string }>;
    title: string[];
  };
  featured: {
    collaboration: string;
    eyebrow: string;
    title: string[];
    subtitle: string;
    detailsLabel: string;
  };
  footer: {
    adminLink: string;
    copyrightName: string;
    note: string;
    topLink: string;
  };
  header: {
    availability: string;
    brand: string;
    nav: { about: string; contact: string; work: string };
  };
  hero: {
    cta: string;
    description: string;
    eyebrow: string;
    image: string;
    imageAlt: string;
    imageCaption: string[];
    period: string;
    title: string[];
  };
  intro: {
    accent: string;
    eyebrow: string;
    practice: string[];
    title: string;
  };
  journal: {
    credit: string;
    description: string;
    linkLabel: string;
    period: string;
    title: string[];
  };
  work: {
    filters: Record<string, string>;
    note: string;
    subtitle: string;
    detailsLabel: string;
    title: string[];
  };
}

export const siteContent: SiteContent = pageContent;

export function normalizeSiteContent(value: Partial<SiteContent>): SiteContent {
  const legacy = !value.appearance;
  return {
    ...siteContent,
    ...value,
    header: {
      ...siteContent.header,
      ...value.header,
      nav: { ...siteContent.header.nav, ...value.header?.nav },
    },
    hero: {
      ...siteContent.hero,
      ...value.hero,
      ...(legacy
        ? {
            title: [value.header?.brand || siteContent.header.brand],
            image: siteContent.hero.image,
            imageAlt: siteContent.hero.imageAlt,
            imageCaption: siteContent.hero.imageCaption,
          }
        : {}),
    },
    intro: { ...siteContent.intro, ...value.intro },
    featured: { ...siteContent.featured, ...value.featured },
    work: {
      ...siteContent.work,
      ...value.work,
      filters: { ...siteContent.work.filters, ...value.work?.filters },
    },
    journal: { ...siteContent.journal, ...value.journal },
    about: { ...siteContent.about, ...value.about },
    contact: { ...siteContent.contact, ...value.contact },
    footer: { ...siteContent.footer, ...value.footer },
    appearance: Object.fromEntries(
      sectionIds.map((id) => [
        id,
        { ...siteContent.appearance[id], ...value.appearance?.[id] },
      ])
    ) as SiteContent["appearance"],
  };
}

export function contrastInk(hex: string) {
  const match = /^#([0-9a-f]{6})$/iu.exec(hex);
  if (!match) return "#101110";
  const value = Number.parseInt(match[1], 16);
  const rgb = [(value >> 16) & 255, (value >> 8) & 255, value & 255];
  const luminance = rgb
    .map((channel) => {
      const s = channel / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    })
    .reduce(
      (total, channel, index) =>
        total + channel * [0.2126, 0.7152, 0.0722][index],
      0
    );
  return luminance > 0.179 ? "#101110" : "#ffffff";
}
