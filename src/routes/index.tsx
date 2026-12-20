import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Project } from "../data/projects";
import { projects } from "../data/projects";
import { siteContent } from "../data/site-content";

export const Route = createFileRoute("/")({ component: Home });

// Red and green encode inward displacement at the horizontal and vertical edges.
const navbarRefractionMap = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none">
    <defs>
      <linearGradient id="horizontal">
        <stop offset="0" stop-color="#ff0000"/>
        <stop offset=".012" stop-color="#b00000"/>
        <stop offset=".035" stop-color="#800000"/>
        <stop offset=".965" stop-color="#800000"/>
        <stop offset=".988" stop-color="#500000"/>
        <stop offset="1" stop-color="#000000"/>
      </linearGradient>
      <linearGradient id="vertical" x2="0" y2="1">
        <stop offset="0" stop-color="#00ff00"/>
        <stop offset=".06" stop-color="#00b000"/>
        <stop offset=".18" stop-color="#008000"/>
        <stop offset=".82" stop-color="#008000"/>
        <stop offset=".94" stop-color="#005000"/>
        <stop offset="1" stop-color="#000000"/>
      </linearGradient>
    </defs>
    <rect width="100" height="100" fill="url(#horizontal)"/>
    <rect width="100" height="100" fill="url(#vertical)" style="mix-blend-mode:screen"/>
  </svg>`
)}`;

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

  const journal = projects.find((project) => project.id === "photosjournalism");
  return (
    <div className="portfolio">
      <a className="skip-link" href="#work">
        Langsung ke karya
      </a>
      <header className="topbar">
        <svg
          aria-hidden="true"
          className="navbar-filter"
          focusable="false"
          height="0"
          width="0"
        >
          <defs>
            <filter
              colorInterpolationFilters="sRGB"
              height="100%"
              id="navbar-refraction"
              width="100%"
              x="0%"
              y="0%"
            >
              <feImage
                href={navbarRefractionMap}
                preserveAspectRatio="none"
                result="edgeMap"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="edgeMap"
                scale="14"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>
        <nav aria-label="Navigasi utama" className="nav">
          <a
            aria-label="Fikri Naufal, halaman utama"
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
        <section aria-labelledby="hero-title" className="shell opening">
          <div className="opening-top">
            <p>{siteContent.hero.eyebrow}</p>
            <p>Portfolio · 2021—2026</p>
          </div>
          <h1 id="hero-title">{siteContent.header.brand}</h1>
          <div className="opening-bottom">
            <p>{siteContent.hero.description}</p>
            <a className="text-link" href="#work">
              {siteContent.hero.cta}
            </a>
          </div>
          {featuredProject && (
            <button
              aria-label="Lihat proyek Dinas Lingkungan Hidup DKI Jakarta"
              className="opening-work"
              onClick={() => setSelected(featuredProject)}
              type="button"
            >
              <div className="campaign-crop">
                <img
                  alt="Rangkaian desain media sosial DLH DKI Jakarta tentang polusi udara dan pengelolaan sampah"
                  fetchPriority="high"
                  height="1080"
                  src="assets/dlh-campaign-board.png"
                  width="1920"
                />
              </div>
              <span className="opening-work-caption">
                <span>DLH DKI Jakarta</span>
                <span>Desain · Motion · Video</span>
                <span>2024—2026</span>
              </span>
            </button>
          )}
        </section>
        <section aria-labelledby="practice-title" className="shell practice">
          <p className="section-label">{siteContent.intro.eyebrow}</p>
          <div>
            <h2 id="practice-title">
              {siteContent.intro.title} <span>{siteContent.intro.accent}</span>
            </h2>
            <p className="practice-note">
              {siteContent.intro.practice.join(" / ")}
            </p>
          </div>
        </section>
        {featuredProject && (
          <section
            aria-labelledby="featured-title"
            className="shell selected-work"
          >
            <div className="section-heading">
              <h2 id="featured-title">{siteContent.featured.eyebrow}</h2>
              <p>{siteContent.featured.collaboration}</p>
            </div>
            <div className="feature-layout">
              <div className="feature-title">
                <p className="section-label">
                  {featuredProject.category} / {featuredProject.year}
                </p>
                <h3>
                  Dinas
                  <br />
                  Lingkungan
                  <br />
                  Hidup.
                </h3>
                <p>DKI Jakarta</p>
              </div>
              <div className="feature-poster">
                <img
                  alt={siteContent.hero.imageAlt}
                  height="250"
                  loading="lazy"
                  src={featuredProject.image}
                  width="250"
                />
              </div>
              <div className="feature-description">
                <p>{featuredProject.work}</p>
                <p className="project-credit">{featuredProject.role}</p>
                <button
                  className="text-link"
                  onClick={() => setSelected(featuredProject)}
                  type="button"
                >
                  Lihat detail proyek
                </button>
              </div>
            </div>
          </section>
        )}
        <section
          aria-labelledby="work-title"
          className="work-section"
          id="work"
        >
          <div className="shell">
            <div className="section-heading archive-heading">
              <h2 id="work-title">{siteContent.work.title.join(" ")}</h2>
              <p>Video, motion, desain, fotografi.</p>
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
                      Lihat detail<span aria-hidden="true"> +</span>
                    </span>
                  </button>
                  <p className="project-credit">{project.role}</p>
                </article>
              ))}
            </div>
            <p className="order-note">{siteContent.work.note}</p>
          </div>
        </section>
        <section aria-labelledby="journal-title" className="shell journalism">
          <div className="journal-intro">
            <p className="section-label">
              {siteContent.work.journalCredit} · 2021—2022
            </p>
            <h2 id="journal-title">
              Dari
              <br />
              lapangan.
            </h2>
            <p>
              Enam liputan foto jurnalistik. Dari Bandung, Sumedang, hingga
              Cugenang.
            </p>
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
                <span className="journal-source">Baca di Photo’s Speak ↗</span>
              </a>
            ))}
          </div>
        </section>
        <section
          aria-labelledby="about-title"
          className="about-section"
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
          className="shell contact"
          id="contact"
        >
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
        </section>
      </main>
      <footer className="shell portfolio-footer">
        <span>
          © {new Date().getFullYear()} {siteContent.footer.copyrightName}
        </span>
        <span>{siteContent.footer.note}</span>
        <a href="#home">{siteContent.footer.topLink}</a>
        <a href="/fikri-portfolio/admin/">{siteContent.footer.adminLink}</a>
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
