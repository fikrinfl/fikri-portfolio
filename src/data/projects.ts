import projectData from "./projects.json" with { type: "json" };

export interface ProjectLink {
  label: string;
  url: string;
}

export interface ProjectPhoto {
  date: string;
  title: string;
  url: string;
}

export interface ProjectMedia {
  alt?: string;
  image?: string;
  portrait?: boolean;
  url?: string;
}

export interface Project {
  category: string;
  featured?: boolean;
  id: string;
  image?: string;
  links?: ProjectLink[];
  media?: ProjectMedia[];
  photos?: ProjectPhoto[];
  projectType?: string;
  role: string;
  scope?: string[];
  short?: string;
  tags: string[];
  title: string;
  video?: boolean;
  work: string;
  workUnder?: string;
  year: string;
}

export const projects: Project[] = projectData as Project[];
