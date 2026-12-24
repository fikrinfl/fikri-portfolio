import { createFileRoute } from "@tanstack/react-router";
import type { CSSProperties } from "react";
import { useEffect, useState } from "react";
import { ContactIcon } from "../components/contact-icon";
import { asset, Header } from "../components/portfolio-controls";
import { Projects } from "../components/projects";
import type { PreviewDraft } from "../data/preview";
import { previewMessage, previewReady } from "../data/preview";
import { projects as defaultProjects } from "../data/projects";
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

export function Home() {
  const [previewDraft, setPreviewDraft] = useState<PreviewDraft | null>(null);
  const siteContent = previewDraft?.content ?? defaultSiteContent;
  const projects = previewDraft?.projects ?? defaultProjects;
  const previewSection = previewDraft?.section;

  useEffect(() => {
    if (
      window.parent === window ||
      !new URLSearchParams(window.location.search).has("editor-preview")
    ) {
      return;
    }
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
    if (!previewSection) {
      return;
    }
    if (previewSection === "header" || previewSection === "hero") {
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    document
      .querySelector(`[data-section="${previewSection}"]`)
      ?.scrollIntoView({ behavior: "instant", block: "start" });
  }, [previewSection]);

  const { header, hero, intro, about, contact, work, footer } = siteContent;
  const section = (id: SectionId) => ({
    "data-section": id,
    style: sectionStyle(siteContent, id),
  });
  return (
    <div className="portfolio" lang="en">
      <a className="skip-link" href="#work">
        Skip to work
      </a>
      <header {...section("header")}>
        <Header header={header} />
      </header>
      <main id="home">
        <section className="opening" {...section("hero")}>
          <div className="portrait">
            <img
              alt={hero.imageAlt}
              fetchPriority="high"
              height="1672"
              src={asset(hero.image)}
              width="941"
            />
          </div>
          <p className="folio">{hero.eyebrow}</p>
          <p className="description">{hero.description}</p>
          <h1>{hero.title.join(" ")}</h1>
        </section>
        <div
          className="body-art"
          style={
            {
              "--backdrop-color": siteContent.appearance.intro.background,
            } as CSSProperties
          }
        >
          <section className="intro" {...section("intro")}>
            <p>
              <strong>{intro.title}</strong> {intro.accent}
            </p>
            <img
              alt=""
              className="orbit-right"
              height="1537"
              src={asset("assets/orbit-right.svg")}
              width="1729"
            />
          </section>
          <img
            alt=""
            className="orbit-left"
            height="2494"
            src={asset("assets/orbit-left.svg")}
            width="2361"
          />
          <section className="work-panel" id="work" {...section("work")}>
            <h2>
              {work.title.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </h2>
            <Projects content={siteContent} projects={projects} />
          </section>
          <section className="history" id="about" {...section("about")}>
            <h2>{about.eyebrow}</h2>
            {projects
              .filter((p) =>
                ["dlh", "pmdsu", "erispro", "sarvara"].includes(p.id)
              )
              .map((p) => (
                <div className="record" key={p.id}>
                  <span>{p.year}</span>
                  <div>
                    <strong>{p.title}</strong>
                    <p>{p.role}</p>
                  </div>
                </div>
              ))}
            <h2>Education</h2>
            {about.facts.map((fact) => (
              <div className="record" key={fact.label}>
                <span>{fact.label}</span>
                <div>
                  <strong>{fact.lines[0]}</strong>
                  <p>{fact.lines.slice(1).join(" · ")}</p>
                </div>
              </div>
            ))}
          </section>
        </div>
        <section className="contact" id="contact" {...section("contact")}>
          <h2>{contact.title.join(" ")}</h2>
          <a
            className="resume"
            download
            href={asset("assets/Fikri-Naufal.pdf")}
          >
            Download Resume
          </a>
          <div className="contact-info">
            <h3>{contact.eyebrow}</h3>
            <a href="tel:+6282217784846">
              <ContactIcon name="phone" />
              +6282217784846
            </a>
            <a href="mailto:fikrinaufal21@gmail.com">
              <ContactIcon name="email" />
              fikrinaufal21@gmail.com
            </a>
            <nav aria-label={contact.socialLabel} className="contact-socials">
              {contact.socials.map((s) => (
                <a href={s.url} key={s.label} rel="noreferrer" target="_blank">
                  <ContactIcon name={s.label} />
                  {s.label}
                </a>
              ))}
            </nav>
          </div>
          <div className="contact-address">
            <h3>Address</h3>
            <p>
              Bumi Panyileukan blok R1 no.10, Panyileukan, Kota Bandung, Jawa
              Barat, 40614
            </p>
          </div>
          <footer data-section="footer">
            <span>
              © {new Date().getFullYear()} {footer.copyrightName}
            </span>
            <a href="#home">{footer.topLink}</a>
            <a
              href={
                import.meta.env.VITE_ADMIN_URL ||
                `${import.meta.env.BASE_URL}admin/`
              }
            >
              {footer.adminLink}
            </a>
          </footer>
        </section>
      </main>
    </div>
  );
}
