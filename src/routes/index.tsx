import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Project } from "../data/projects";
import { projects } from "../data/projects";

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
          <span>FIKRI NAUFAL</span>
        </a>
        <nav aria-label="Navigasi utama" className="nav">
          <a href="#work">Karya</a>
          <a href="#about">Tentang</a>
          <a href="#contact">Kontak</a>
        </nav>
        <span className="availability">Bandung · Open for work</span>
      </header>
      <main id="home">
        <section aria-labelledby="hero-title" className="shell hero">
          <p className="coordinates">
            06°54′ LS
            <br />
            107°36′ BT
            <br />
            ARCHIVE / 21—26
          </p>
          <div className="hero-copy">
            <div className="hero-index">
              <span className="rule" />
              <p className="eyebrow">
                Melihat · mencatat · membingkai / 2021—2026
              </p>
            </div>
            <h1 id="hero-title">
              <span>Rasa</span>
              <span className="outline">ingin</span>
              <span>tahu.</span>
            </h1>
            <div className="hero-bottom">
              <p>
                <strong>Nurul Iman Fikri Naufal</strong>
                <br />
                Saya Fikri. Latar jurnalistik membuat saya bertanya dulu sebelum
                memilih gambar: siapa yang ada di dalam cerita, dan detail apa
                yang layak diingat.
              </p>
              <a className="hero-link" href="#work">
                Jelajahi karya <span aria-hidden="true">↘</span>
              </a>
            </div>
          </div>
          <figure className="hero-art">
            <img
              alt="Dua pekerja memilah sampah dalam materi kampanye ekonomi sirkular DLH DKI Jakarta"
              fetchPriority="high"
              height={250}
              src="assets/dlh-workers.jpg"
              width={250}
            />
            <figcaption className="hero-art-label">
              <span>
                Dinas Lingkungan Hidup
                <br />
                DKI Jakarta
              </span>
              <span>01 / 14</span>
            </figcaption>
          </figure>
        </section>
        <div className="ticker">
          <div aria-hidden="true" className="ticker-track">
            {[
              "Video",
              "Motion",
              "Photography",
              "Design",
              "Video",
              "Motion",
              "Photography",
              "Design",
            ].map((item, index) => (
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
            <p className="eyebrow">[ Praktik kreatif ]</p>
            <span className="eyebrow">01 — 04</span>
          </div>
          <div className="intro">
            <h2 className="intro-statement" id="about-intro-title">
              Rasa ingin tahu datang <em>duluan.</em>
            </h2>
            <div className="intro-meta">
              <p>
                <strong>Ruang kerja</strong>Video &amp; editing
                <br />
                Motion design
                <br />
                Fotografi &amp; desain
              </p>
              <p>
                <strong>Latar</strong>Ilmu Komunikasi — Jurnalistik
                <br />
                UIN Sunan Gunung Djati Bandung
                <br />
                2019—2024 · IPK 3,29
              </p>
            </div>
          </div>
        </section>
        <section aria-labelledby="featured-title" className="shell section">
          <div className="section-head">
            <p className="eyebrow">[ Pilihan karya ]</p>
            <span className="eyebrow">Dikerjakan bersama AJAG Studio</span>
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
                <p className="eyebrow">[ Potongan yang saya buat ]</p>
                <h2 id="work-title">
                  Yang tertinggal
                  <br />
                  di kepala.
                </h2>
              </div>
              <div className="work-tools">
                <fieldset aria-label="Filter karya" className="filters">
                  {[
                    ["all", "Semua"],
                    ["video", "Video"],
                    ["motion", "Motion"],
                    ["design", "Desain"],
                    ["photo", "Foto"],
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
            <p className="order-note">
              Pilih kartu untuk membaca cerita di balik tiap karya.
            </p>
            <section
              aria-label="Liputan foto jurnalistik Photo’s Speak"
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
                  <span>FOTO / 2021–22</span>
                  <strong>{photo.title}</strong>
                  <span>{photo.date} · Photo’s Speak</span>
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
              <p className="eyebrow">[ Sedikit tentang cara saya melihat ]</p>
              <h2 id="about-title">
                Lihat.
                <br />
                Rasa.
                <br />
                Cerita.
              </h2>
            </div>
            <div className="about-copy">
              <p>
                Saya terbiasa bertanya sebelum mengarahkan kamera: siapa yang
                ada di dalam cerita, apa yang sedang berubah, dan detail apa
                yang mudah terlewat. Dari situ saya menyusun gambar, gerak, dan
                desain yang membantu cerita itu terasa dekat.
              </p>
              <div className="facts">
                <div className="fact">
                  <span>Basis</span>
                  <strong>Bandung, Indonesia</strong>
                </div>
                <div className="fact">
                  <span>Pendidikan</span>
                  <strong>
                    S1 Ilmu Komunikasi
                    <br />
                    UIN Sunan Gunung Djati
                  </strong>
                </div>
                <div className="fact">
                  <span>Fokus</span>
                  <strong>Visual storytelling</strong>
                </div>
                <div className="fact">
                  <span>Kolaborasi</span>
                  <strong>Freelance · Studio · Tim kreatif</strong>
                </div>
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
            <p className="eyebrow">[ Kalau ada cerita ]</p>
            <h2 id="contact-title">
              Sapa
              <br />
              saya.
            </h2>
          </div>
          <div className="contact-action">
            <span className="eyebrow">Temukan saya di</span>
            <div className="socials">
              <a
                href="https://instagram.com/fikri_nfl"
                rel="noreferrer"
                target="_blank"
              >
                Instagram
              </a>
              <a
                href="https://behance.net/fikrinaufal"
                rel="noreferrer"
                target="_blank"
              >
                Behance
              </a>
              <a
                href="https://linkedin.com/in/nurul-iman-fikri-naufal"
                rel="noreferrer"
                target="_blank"
              >
                LinkedIn
              </a>
            </div>
          </div>
        </section>
      </main>
      <footer className="shell">
        <span>© {new Date().getFullYear()} Fikri Naufal</span>
        <span>Dikumpulkan pelan-pelan · Bandung</span>
        <a href="#home">Kembali ke atas ↑</a>
        <a href="/fikri-portfolio/admin/">Kelola konten ↗</a>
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
