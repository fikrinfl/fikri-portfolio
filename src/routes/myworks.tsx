import { createFileRoute } from "@tanstack/react-router";
import { asset, Header } from "../components/portfolio-controls";
import { Projects } from "../components/projects";
import { projects } from "../data/projects";
import { siteContent } from "../data/site-content";

export const Route = createFileRoute("/myworks")({
  head: () => ({ meta: [{ title: "Work Archive — Fikri Naufal" }] }),
  component: Archive,
});

function Archive() {
  return (
    <div className="portfolio archive" lang="en">
      <Header archive header={siteContent.header} />
      <main>
        <img
          alt=""
          className="orbit-archive"
          height="2286"
          src={asset("assets/orbit-archive.svg")}
          width="2577"
        />
        <h1>{siteContent.work.subtitle}</h1>
        <section aria-label="Projects" id="work">
          <Projects archive content={siteContent} projects={projects} />
        </section>
      </main>
      <footer>
        <a href={import.meta.env.BASE_URL}>Fikri Naufal</a>
        <a href="#work">{siteContent.footer.topLink}</a>
      </footer>
    </div>
  );
}
