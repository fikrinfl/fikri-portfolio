import pageContent from "./site-content.json" with { type: "json" };

export interface SiteContent {
  about: {
    description: string;
    eyebrow: string;
    facts: Array<{ label: string; lines: string[] }>;
    title: string[];
  };
  contact: {
    eyebrow: string;
    socialLabel: string;
    socials: Array<{ label: string; url: string }>;
    title: string[];
  };
  featured: {
    collaboration: string;
    eyebrow: string;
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
    archive: string;
    accentLine: number;
    coordinates: string[];
    cta: string;
    description: string;
    eyebrow: string;
    image: string;
    imageAlt: string;
    imageCaption: string[];
    imageIndex: string;
    name: string;
    title: string[];
  };
  intro: {
    accent: string;
    background: string[];
    backgroundLabel: string;
    eyebrow: string;
    index: string;
    practice: string[];
    practiceLabel: string;
    title: string;
  };
  ticker: string[];
  work: {
    eyebrow: string;
    filters: Record<string, string>;
    journalCredit: string;
    journalHeading: string;
    journalPeriod: string;
    note: string;
    title: string[];
  };
}

export const siteContent = pageContent as SiteContent;
