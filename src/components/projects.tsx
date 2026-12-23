import { useCallback, useLayoutEffect, useRef, useState } from "react";
import type { Project } from "../data/projects";
import type { SiteContent } from "../data/site-content";
import { asset } from "./portfolio-controls";

function Artwork({ project }: { project: Project }) {
  const [failed, setFailed] = useState(false);
  if (project.image && project.image !== "assets/dlh-workers.jpg" && !failed) {
    return (
      <span className="artwork">
        {/* biome-ignore lint/a11y/noNoninteractiveElementInteractions: onError replaces an unavailable cover. */}
        <img
          alt=""
          height="250"
          loading="lazy"
          onError={() => setFailed(true)}
          src={asset(project.image)}
          width="250"
        />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className="artwork poster"
      data-project={project.id}
    >
      <span>
        {project.id === "dlh" ? "DLH Jakarta" : project.short || project.title}
      </span>
    </span>
  );
}

export function Projects({
  projects,
  content,
  archive = false,
}: {
  projects: Project[];
  content: SiteContent;
  archive?: boolean;
}) {
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState<Project | null>(null);
  const close = useCallback(() => setSelected(null), []);
  const matches = projects.filter(
    (p) =>
      filter === "all" ||
      p.tags.includes(filter) ||
      (filter === "video" && p.tags.includes("photo"))
  );
  const shown = archive ? matches : matches.slice(0, 8);
  return (
    <>
      <fieldset aria-label="Filter projects" className="filters">
        {Object.entries(content.work.filters).map(([value, label]) => (
          <button
            aria-pressed={value === filter}
            key={value}
            onClick={() => setFilter(value)}
            type="button"
          >
            {label}
          </button>
        ))}
      </fieldset>
      <p aria-live="polite" className="sr-only">
        {shown.length === 1
          ? "1 project shown"
          : `${shown.length} projects shown`}
      </p>
      {!shown.length && (
        <p>No projects match this filter. Choose another category.</p>
      )}
      <div className={archive ? "project-list" : "project-grid"}>
        {shown.map((project, index) => (
          <button
            aria-haspopup="dialog"
            className="project-open"
            key={project.id}
            onClick={() => setSelected(project)}
            type="button"
          >
            {archive ? (
              <>
                <span className="ordinal">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="project-name">{project.title}</span>
                <span className="summary">{project.work}</span>
              </>
            ) : (
              <>
                <Artwork project={project} />
                <span className="card-info">
                  <span className="card-caption">
                    <strong>{project.title}</strong>
                    <span>{project.year}</span>
                  </span>
                  <span className="card-role">{project.role}</span>
                </span>
              </>
            )}
          </button>
        ))}
      </div>
      {!archive && (
        <a className="more" href={`${import.meta.env.BASE_URL}myworks/`}>
          {content.hero.cta}
        </a>
      )}
      {selected && <ProjectDialog onClose={close} project={selected} />}
    </>
  );
}

function ProjectDialog({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    const handleNativeClose = () => onClose();
    function dismissBackdrop(event: MouseEvent) {
      if (event.target === dialog) {
        dialog?.close();
      }
    }
    dialog.addEventListener("click", dismissBackdrop);
    dialog.addEventListener("close", handleNativeClose);
    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      dialog.removeEventListener("close", handleNativeClose);
      dialog.removeEventListener("click", dismissBackdrop);
    };
  }, [onClose]);

  return (
    <dialog
      aria-labelledby="dialog-title"
      className="project-dialog"
      ref={dialogRef}
    >
      <div className="dialog-inner">
        <div className="dialog-top">
          <p className="eyebrow">[ {project.category} ]</p>
          <button
            aria-label="Close project"
            className="dialog-close"
            onClick={() => dialogRef.current?.close()}
            type="button"
          >
            ×
          </button>
        </div>
        {project.id === "dlh" && project.image === "assets/dlh-workers.jpg" ? (
          <div className="campaign">
            <img
              alt="DLH Jakarta social media designs for air pollution and waste management campaigns"
              height="1080"
              src={asset("assets/dlh-campaign-board.png")}
              width="1920"
            />
          </div>
        ) : (
          <Artwork project={project} />
        )}
        <h2 id="dialog-title">{project.title}</h2>
        <div className="dialog-meta">
          <span>{project.year}</span>
          <span>{project.role}</span>
        </div>
        <p className="dialog-desc">{project.work}</p>
        <div className="dialog-links">
          {project.links?.map((link) => (
            <a href={link.url} key={link.url} rel="noreferrer" target="_blank">
              {link.label} ↗
            </a>
          ))}
        </div>
        <ul className="dialog-photo-list">
          {project.photos?.map((photo) => (
            <li key={photo.url}>
              <a href={photo.url} rel="noreferrer" target="_blank">
                <strong>{photo.title}</strong>
                <span>{photo.date} ↗</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
