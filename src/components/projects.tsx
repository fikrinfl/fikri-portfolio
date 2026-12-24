import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { Project } from "../data/projects";
import type { SiteContent } from "../data/site-content";
import { galleryItems } from "../data/social-media";
import { asset } from "./portfolio-controls";

import { Gallery } from "./project-media";

export function Artwork({ project }: { project: Project }) {
  const [playVideo, setPlayVideo] = useState(false);
  useEffect(() => {
    if (project.video) {
      setPlayVideo(
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      );
    }
  }, [project.video]);
  const [failed, setFailed] = useState(false);
  if (project.image && !failed) {
    return (
      <span className="artwork">
        {project.video ? (
          <video
            autoPlay={playVideo}
            loop
            muted
            onError={() => setFailed(true)}
            playsInline
            preload="metadata"
            src={asset(project.image)}
          />
        ) : (
          /* biome-ignore lint/a11y/noNoninteractiveElementInteractions: onError restores the typographic cover. */
          <img
            alt=""
            height="250"
            loading="lazy"
            onError={() => setFailed(true)}
            src={asset(project.image)}
            width="250"
          />
        )}
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className="artwork poster"
      data-project={project.id}
    >
      <span>{project.short || project.title}</span>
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
  const [selectedId, setSelected] = useState<string | null>(null);
  const selected = projects.find((project) => project.id === selectedId);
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
      {!shown.length && <p>No projects in this category.</p>}
      <div className={archive ? "project-list" : "project-grid"}>
        {shown.map((project, index) => (
          <button
            aria-haspopup="dialog"
            className="project-open"
            key={project.id}
            onClick={() => setSelected(project.id)}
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
                <Artwork key={project.image} project={project} />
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

export function ProjectDialog({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const media = galleryItems(project);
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
          <button
            aria-label="Tutup detail proyek"
            className="dialog-close"
            onClick={() => dialogRef.current?.close()}
            type="button"
          >
            ×
          </button>
        </div>
        <h2 id="dialog-title">{project.title}</h2>
        <div className="dialog-details">
          <p className="dialog-desc">{project.work}</p>
          <div>
            <h3>Project Type</h3>
            <p>{project.projectType || project.category}</p>
            {project.workUnder && (
              <>
                <h3>Work Under</h3>
                <p>{project.workUnder}</p>
              </>
            )}
          </div>
          {project.scope?.length ? (
            <div>
              <h3>Scope of Work</h3>
              <ol className="dialog-scope">
                {project.scope.map((line, index) => (
                  <li key={index}>{line}</li>
                ))}
              </ol>
            </div>
          ) : (
            <div>
              <h3>Role</h3>
              <p>{project.role}</p>
            </div>
          )}
        </div>
        {media.length ? (
          <Gallery items={media} />
        ) : (
          project.image && <Artwork key={project.image} project={project} />
        )}
        <div className="dialog-links">
          {project.links
            ?.filter((link) => !media.some((m) => m.url === link.url))
            .map((link) => (
              <a
                href={link.url}
                key={link.url}
                rel="noreferrer"
                target="_blank"
              >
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
