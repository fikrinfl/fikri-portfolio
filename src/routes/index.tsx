import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Project } from "../data/projects";
import { projects } from "../data/projects";
import { siteContent } from "../data/site-content";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState<Project | null>(null);
  const handleClose = useCallback(() => setSelected(null), []);
  const featuredProject =
    projects.find((project) => project.featured) ?? projects[0];
  const shown = useMemo(
    () =>
      projects.filter(
        (project) => filter === "all" || project.tags.includes(filter)
      ),
    [filter]
  );

  return (
    <>
      <header className="shell topbar">
        <a
          aria-label="Fikri Naufal, ke halaman utama"
          className="brand"
          href="#home"
        >
          <span className="brand-mark">F.</span>
          <span>{siteContent.header.brand}</span>
        </a>
        <nav aria-label="Navigasi utama" className="nav">
          <a href="#work">{siteContent.header.nav.work}</a>
          <a href="#about">{siteContent.header.nav.about}</a>
          <a href="#contact">{siteContent.header.nav.contact}</a>
        </nav>
        <span className="availability">{siteContent.header.availability}</span>
      </header>
      <main id="home">
        <section aria-labelledby="hero-title" className="shell hero">
          <p className="coordinates">
            {siteContent.hero.coordinates.map((coordinate) => (
              <span key={coordinate}>
                {coordinate}
                <br />
              </span>
            ))}
            {siteContent.hero.archive}
          </p>
          <div className="hero-copy">
            <div className="hero-index">
              <span className="rule" />
              <p className="eyebrow">{siteContent.hero.eyebrow}</p>
            </div>
            <h1 id="hero-title">
              {siteContent.hero.title.map((line, index) => (
                <span
                  className={
                    index === siteContent.hero.accentLine
                      ? "outline"
                      : undefined
                  }
                  key={`${line}-${index}`}
                >
                  {line}
                </span>
              ))}
            </h1>
            <div className="hero-bottom">
              <p>
                <strong>{siteContent.hero.name}</strong>
                <br />
                {siteContent.hero.description}
              </p>
              <a className="hero-link" href="#work">
                {siteContent.hero.cta} <span aria-hidden="true">↘</span>
              </a>
            </div>
          </div>
          <figure className="hero-art">
            <img
              alt={siteContent.hero.imageAlt}
              fetchPriority="high"
              height={250}
              src={siteContent.hero.image}
              width={250}
            />
            <figcaption className="hero-art-label">
              <span>
                {siteContent.hero.imageCaption.map((line) => (
                  <span key={line}>
                    {line}
                    <br />
                  </span>
                ))}
              </span>
              <span>{siteContent.hero.imageIndex}</span>
            </figcaption>
          </figure>
        </section>
        <div className="ticker">
          <div aria-hidden="true" className="ticker-track">
            {siteContent.ticker.map((item, index) => (
              <span key={`${item}-${index}`}>{item}</span>
            ))}
          </div>
        </div>
        <section
          aria-labelledby="about-intro-title"
          className="shell section"
          id="about"
        >
          <div className="section-head">
            <p className="eyebrow">[ {siteContent.intro.eyebrow} ]</p>
            <span className="eyebrow">{siteContent.intro.index}</span>
          </div>
          <div className="intro">
            <h2 className="intro-statement" id="about-intro-title">
              {siteContent.intro.title} <em>{siteContent.intro.accent}</em>
            </h2>
            <div className="intro-meta">
              <p>
                <strong>{siteContent.intro.practiceLabel}</strong>
                {siteContent.intro.practice.map((line) => (
                  <span className="content-line" key={line}>
                    {line}
                  </span>
                ))}
              </p>
              <p>
                <strong>{siteContent.intro.backgroundLabel}</strong>
                {siteContent.intro.background.map((line) => (
                  <span className="content-line" key={line}>
                    {line}
                  </span>
                ))}
              </p>
            </div>
          </div>
        </section>
        <section aria-labelledby="featured-title" className="shell section">
          <div className="section-head">
            <p className="eyebrow">[ {siteContent.featured.eyebrow} ]</p>
            <span className="eyebrow">
              {siteContent.featured.collaboration}
            </span>
          </div>
          {featuredProject && (
            <div className="featured-grid">
              <div className="feature-image">
                <img
                  alt={featuredProject.title}
                  height={188}
                  loading="lazy"
                  src={featuredProject.image ?? "assets/dlh-workers.jpg"}
                  width={500}
                />
                <span className="image-tag">
                  {featuredProject.category} · {featuredProject.year}
                </span>
              </div>
              <article className="featured-copy">
                <p className="eyebrow">{featuredProject.tags.join(" / ")}</p>
                <h3 id="featured-title">
                  {featuredProject.short ?? featuredProject.title}
                </h3>
                <p>{featuredProject.work}</p>
                <div className="featured-foot">
                  <span>{featuredProject.role}</span>
                  <button
                    onClick={() => setSelected(featuredProject)}
                    type="button"
                  >
                    Lihat proyek <span aria-hidden="true">↗</span>
                  </button>
                </div>
              </article>
            </div>
          )}
        </section>
        <section
          aria-labelledby="work-title"
          className="work-section"
          id="work"
        >
          <div className="shell">
            <div className="section-head">
              <div>
                <p className="eyebrow">[ {siteContent.work.eyebrow} ]</p>
                <h2 id="work-title">
                  {siteContent.work.title.map((line, index) => (
                    <span key={`${line}-${index}`}>
                      {line}
                      {index < siteContent.work.title.length - 1 && <br />}
                    </span>
                  ))}
                </h2>
              </div>
              <div className="work-tools">
                <fieldset aria-label="Filter karya" className="filters">
                  {[
                    ["all", siteContent.work.filters.all],
                    ["video", siteContent.work.filters.video],
                    ["motion", siteContent.work.filters.motion],
                    ["design", siteContent.work.filters.design],
                    ["photo", siteContent.work.filters.photo],
                  ].map(([value, label]) => (
                    <button
                      aria-pressed={filter === value}
                      className="filter"
                      key={value}
                      onClick={() => setFilter(value ?? "all")}
                      type="button"
                    >
                      {label}
                    </button>
                  ))}
                </fieldset>
              </div>
            </div>
            <p aria-live="polite" className="sr-only">
              {shown.length} proyek ditampilkan.
            </p>
            <div className="project-grid">
              {shown.map((project, index) => (
                <article
                  className={`project-card ${project.image ? "has-photo" : ""} ${index % 7 === 6 ? "feature-wide" : ""}`}
                  key={project.id}
                >
                  <div className="card-top">
                    <span className="card-category">{project.category}</span>
                    <span className="card-year">{project.year}</span>
                  </div>
                  {project.image && (
                    <img
                      alt=""
                      className="card-visual"
                      height={250}
                      loading="lazy"
                      src={project.image}
                      width={250}
                    />
                  )}
                  <button
                    className="card-title"
                    onClick={() => setSelected(project)}
                    type="button"
                  >
                    {(project.short || project.title)
                      .split("\n")
                      .map((line, i) => (
                        <span key={`${line}-${i}`}>
                          {line}
                          {i <
                            (project.short || project.title).split("\n")
                              .length -
                              1 && <br />}
                        </span>
                      ))}
                  </button>
                  <div className="card-bottom">
                    <span>{project.role}</span>
                    <span aria-hidden="true" className="card-arrow">
                      ↗
                    </span>
                  </div>
                </article>
              ))}
            </div>
            <p className="order-note">{siteContent.work.note}</p>
            <section
              aria-label={siteContent.work.journalHeading}
              className="journal-list"
            >
              {(
                projects.find((project) => project.id === "photosjournalism")
                  ?.photos ?? []
              ).map((photo) => (
                <a
                  className="journal-row"
                  href={photo.url}
                  key={photo.url}
                  rel="noreferrer"
                  target="_blank"
                >
                  <span>{siteContent.work.journalPeriod}</span>
                  <strong>{photo.title}</strong>
                  <span>
                    {photo.date} · {siteContent.work.journalCredit}
                  </span>
                  <span aria-hidden="true" className="journal-arrow">
                    ↗
                  </span>
                </a>
              ))}
            </section>
          </div>
        </section>
        <section aria-labelledby="about-title" className="shell section">
          <div className="about-layout">
            <div className="about-title">
              <p className="eyebrow">[ {siteContent.about.eyebrow} ]</p>
              <h2 id="about-title">
                {siteContent.about.title.map((line, index) => (
                  <span key={`${line}-${index}`}>
                    {line}
                    {index < siteContent.about.title.length - 1 && <br />}
                  </span>
                ))}
              </h2>
            </div>
            <div className="about-copy">
              <p>{siteContent.about.description}</p>
              <div className="facts">
                {siteContent.about.facts.map((fact) => (
                  <div className="fact" key={fact.label}>
                    <span>{fact.label}</span>
                    <strong>
                      {fact.lines.map((line, index) => (
                        <span className="content-line" key={`${line}-${index}`}>
                          {line}
                        </span>
                      ))}
                    </strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
        <section
          aria-labelledby="contact-title"
          className="shell contact"
          id="contact"
        >
          <div>
            <p className="eyebrow">[ {siteContent.contact.eyebrow} ]</p>
            <h2 id="contact-title">
              {siteContent.contact.title.map((line, index) => (
                <span key={`${line}-${index}`}>
                  {line}
                  {index < siteContent.contact.title.length - 1 && <br />}
                </span>
              ))}
            </h2>
          </div>
          <div className="contact-action">
            <span className="eyebrow">{siteContent.contact.socialLabel}</span>
            <div className="socials">
              {siteContent.contact.socials.map((social) => (
                <a
                  href={social.url}
                  key={social.label}
                  rel="noreferrer"
                  target="_blank"
                >
                  {social.label}
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>
      <footer className="shell">
        <span>
          © {new Date().getFullYear()} {siteContent.footer.copyrightName}
        </span>
        <span>{siteContent.footer.note}</span>
        <a href="#home">{siteContent.footer.topLink} ↑</a>
        <a href="/fikri-portfolio/admin/">{siteContent.footer.adminLink} ↗</a>
      </footer>
      {selected && <ProjectDialog onClose={handleClose} project={selected} />}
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
    dialog.addEventListener("close", handleNativeClose);
    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      dialog.removeEventListener("close", handleNativeClose);
      if (dialog.open) {
        dialog.close();
      }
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
