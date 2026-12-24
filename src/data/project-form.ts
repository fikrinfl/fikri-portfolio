import type { ProjectLink, ProjectMedia, ProjectPhoto } from "./projects";

export interface ProjectForm {
  category: string;
  featured: boolean;
  id: string;
  image: string;
  links: ProjectLink[];
  media: ProjectMedia[];
  photos: ProjectPhoto[];
  projectType: string;
  role: string;
  scope: string[];
  short: string;
  tags: string;
  title: string;
  video: boolean;
  work: string;
  workUnder: string;
  year: string;
}
