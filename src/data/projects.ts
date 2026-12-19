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

export interface Project {
  category: string;
  featured?: boolean;
  id: string;
  image?: string;
  links?: ProjectLink[];
  photos?: ProjectPhoto[];
  role: string;
  short?: string;
  tags: string[];
  title: string;
  work: string;
  year: string;
}

export const projects: Project[] = projectData as Project[];
