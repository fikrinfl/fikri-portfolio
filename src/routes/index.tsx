import { createFileRoute } from "@tanstack/react-router";
import type { CSSProperties } from "react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { Project } from "../data/projects";
import { projects as defaultProjects } from "../data/projects";
import type { PreviewDraft } from "../data/preview";
import { previewMessage, previewReady } from "../data/preview";
import type { SectionId, SiteContent } from "../data/site-content";
import {
  contrastInk,
  siteContent as defaultSiteContent,
} from "../data/site-content";

export const Route = createFileRoute("/")({ component: Home });

function sectionStyle(content: SiteContent, section: SectionId): CSSProperties {
  const palette = content.appearance[section];
  return {
    "--section-background": palette.background,
    "--section-heading": palette.heading,
    "--section-text": palette.text,
    "--section-muted": palette.muted,
    "--section-accent": palette.accent,
    "--section-accent-ink": contrastInk(palette.accent),
  } as CSSProperties;
}

function Home() {
  const [previewDraft, setPreviewDraft] = useState<PreviewDraft | null>(null);
  const siteContent = previewDraft?.content ?? defaultSiteContent;
  const projects = previewDraft?.projects ?? defaultProjects;
  const previewSection = previewDraft?.section;

  useEffect(() => {
    if (
      window.parent === window ||
      !new URLSearchParams(window.location.search).has("editor-preview")
    )
      return;
    const receive = (event: MessageEvent) => {
      if (
        event.origin === window.location.origin &&
        event.source === window.parent &&
        event.data?.type === previewMessage
      ) {
        setPreviewDraft(event.data.draft as PreviewDraft);
      }
    };
    window.addEventListener("message", receive);
    window.parent.postMessage({ type: previewReady }, window.location.origin);
    return () => window.removeEventListener("message", receive);
  }, []);

  useEffect(() => {
    if (!previewSection) return;
    if (previewSection === "header" || previewSection === "hero") {
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    document
      .querySelector(`[data-section="${previewSection}"]`)
      ?.scrollIntoView({ behavior: "instant", block: "start" });
  }, [previewSection]);

  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState<Project | null>(null);
  const handleClose = useCallback(() => setSelected(null), []);
  const shown = useMemo(
    () =>
      projects.filter(
        (project) =>
          project.id !== "dlh" &&
          (filter === "all" || project.tags.includes(filter))
      ),
    [filter, projects]
  );

  const journal = projects.find((project) => project.id === "photosjournalism");
  return (
    <div className="portfolio">
      <a className="skip-link" href="#work">
        Langsung ke karya
      </a>
      <header
        className="topbar"
        data-section="header"
        style={sectionStyle(siteContent, "header")}
      >
        <nav aria-label="Navigasi utama" className="nav">
          <a
            aria-label={`${siteContent.header.brand}, halaman utama`}
            className="brand"
            href="#home"
          >
            {siteContent.header.brand}
          </a>
          <div className="nav-links">
            <a href="#work">{siteContent.header.nav.work}</a>
            <a href="#about">{siteContent.header.nav.about}</a>
          </div>
          <div className="nav-actions">
            <span className="availability">
              {siteContent.header.availability}
            </span>
            <a className="nav-contact" href="#contact">
              {siteContent.header.nav.contact}
            </a>
          </div>
        </nav>
      </header>
      <main id="home">
        <section
          aria-labelledby="hero-title"
          className="site-section"
          data-section="hero"
          style={sectionStyle(siteContent, "hero")}
        >
          <div className="shell opening">
            <div className="opening-top">
              <p>{siteContent.hero.eyebrow}</p>
              <p>{siteContent.hero.period}</p>
            </div>
            <h1 id="hero-title">
              {siteContent.hero.title.map((line, index) => (
                <span key={index}>{line}</span>
              ))}
            </h1>
            <div className="opening-bottom">
              <p>{siteContent.hero.description}</p>
              <a className="text-link" href="#work">
                {siteContent.hero.cta}
              </a>
            </div>
          </div>
        </section>
        <section
          aria-labelledby="practice-title"
          className="site-section"
          data-section="intro"
          style={sectionStyle(siteContent, "intro")}
        >
          <div className="shell practice">
            <p className="section-label">{siteContent.intro.eyebrow}</p>
            <div>
              <h2 id="practice-title">
                {siteContent.intro.title}{" "}
                <span>{siteContent.intro.accent}</span>
              </h2>
              <p className="practice-note">
                {siteContent.intro.practice.join(" / ")}
              </p>
            </div>
          </div>
        </section>
        <section
          aria-labelledby="work-title"
          className="site-section work-section"
          data-section="work"
          style={sectionStyle(siteContent, "work")}
          id="work"
        >
          <div className="shell">
            <div className="section-heading archive-heading">
              <h2 id="work-title">{siteContent.work.title.join(" ")}</h2>
              <p>{siteContent.work.subtitle}</p>
            </div>
            <fieldset aria-label="Filter karya" className="filters">
              {["all", "video", "motion", "design", "photo"].map((value) => (
                <button
                  aria-pressed={filter === value}
                  className="filter"
                  key={value}
                  onClick={() => setFilter(value)}
                  type="button"
                >
                  {siteContent.work.filters[value]}
                </button>
              ))}
            </fieldset>
            <p aria-live="polite" className="sr-only">
              {shown.length} proyek ditampilkan.
            </p>
            <div className="project-list">
              {shown.map((project) => (
                <article className="project-row" key={project.id}>
                  <button
                    className="project-open"
                    onClick={() => setSelected(project)}
                    type="button"
                  >
                    <span className="project-name">
                      {(project.short || project.title).replaceAll("\n", " ")}
                    </span>
                    <span className="project-category">{project.category}</span>
                    <span className="project-year">{project.year}</span>
                    <span className="project-detail">
                      {siteContent.work.detailsLabel}
                      <span aria-hidden="true"> +</span>
                    </span>
                  </button>
                  <p className="project-credit">{project.role}</p>
                </article>
              ))}
            </div>
            <p className="order-note">{siteContent.work.note}</p>
          </div>
        </section>
        <section
          aria-labelledby="journal-title"
          className="site-section"
          data-section="journal"
          style={sectionStyle(siteContent, "journal")}
        >
          <div className="shell journalism">
            <div className="journal-intro">
              <p className="section-label">
                {siteContent.journal.credit} · {siteContent.journal.period}
              </p>
              <h2 id="journal-title">
                {siteContent.journal.title.map((line, index) => (
                  <span key={index}>{line}</span>
                ))}
              </h2>
              <p>{siteContent.journal.description}</p>
            </div>
            <div className="journal-list">
              {journal?.photos?.map((photo) => (
                <a
                  className="journal-row"
                  href={photo.url}
                  key={photo.url}
                  rel="noreferrer"
                  target="_blank"
                >
                  <span>{photo.date}</span>
                  <strong>{photo.title}</strong>
                  <span className="journal-source">
                    {siteContent.journal.linkLabel} ↗
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>
        <section
          aria-labelledby="about-title"
          className="site-section about-section"
          data-section="about"
          style={sectionStyle(siteContent, "about")}
          id="about"
        >
          <div className="shell about-layout">
            <div>
              <p className="section-label">{siteContent.about.eyebrow}</p>
              <h2 id="about-title">
                {siteContent.about.title.map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </h2>
            </div>
            <div className="about-copy">
              <p>{siteContent.about.description}</p>
              <dl className="facts">
                {siteContent.about.facts.map((fact) => (
                  <div className="fact" key={fact.label}>
                    <dt>{fact.label}</dt>
                    <dd>{fact.lines.join(" · ")}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>
        <section
          aria-labelledby="contact-title"
          className="site-section"
          data-section="contact"
          style={sectionStyle(siteContent, "contact")}
          id="contact"
        >
          <div className="shell contact">
            <p className="section-label">{siteContent.contact.eyebrow}</p>
            <h2 id="contact-title">{siteContent.contact.title.join(" ")}</h2>
            <div className="contact-bottom">
              <p>{siteContent.contact.socialLabel}</p>
              <div className="socials">
                {siteContent.contact.socials.map((social) => (
                  <a
                    href={social.url}
                    key={social.label}
                    rel="noreferrer"
                    target="_blank"
                  >
                    {social.label} ↗
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer
        className="site-section"
        data-section="footer"
        style={sectionStyle(siteContent, "footer")}
      >
        <div className="shell portfolio-footer">
          <span>
            © {new Date().getFullYear()} {siteContent.footer.copyrightName}
          </span>
          <span>{siteContent.footer.note}</span>
          <a href="#home">{siteContent.footer.topLink}</a>
          <a
            href={
              import.meta.env.VITE_ADMIN_URL ||
              `${import.meta.env.BASE_URL}admin/`
            }
          >
            {siteContent.footer.adminLink}
          </a>
        </div>
      </footer>
      {selected && <ProjectDialog onClose={handleClose} project={selected} />}
    </div>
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
    dialog.addEventListener("close", handleNativeClose);
    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      dialog.removeEventListener("close", handleNativeClose);
    };
  }, [onClose]);

  return (
    <dialog
      aria-labelledby="dialog-title"
      className="project-dialog"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          dialogRef.current?.close();
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          dialogRef.current?.close();
        }
      }}
      ref={dialogRef}
    >
      <div className="dialog-inner">
        <div className="dialog-top">
          <p className="eyebrow">[ {project.category} ]</p>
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
