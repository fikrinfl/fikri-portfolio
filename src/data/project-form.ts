import type { ProjectLink, ProjectPhoto } from "./projects";

export interface ProjectForm {
  category: string;
  featured: boolean;
  id: string;
  image: string;
  links: ProjectLink[];
  photos: ProjectPhoto[];
  role: string;
  short: string;
  tags: string;
  title: string;
  work: string;
  year: string;
}
