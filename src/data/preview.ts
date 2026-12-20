import type { Project } from "./projects";
import type { SectionId, SiteContent } from "./site-content";

export interface PreviewDraft {
  content: SiteContent;
  projects: Project[];
  section: SectionId;
}

export const previewMessage = "portfolio-draft-preview";
export const previewReady = "portfolio-preview-ready";
