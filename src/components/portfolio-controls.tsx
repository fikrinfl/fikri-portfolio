import { useEffect, useState } from "react";
import type { SiteContent } from "../data/site-content";

export function asset(path: string) {
  return path.startsWith("assets/") ? import.meta.env.BASE_URL + path : path;
}

export function Header({
  header,
  archive = false,
}: {
  header: SiteContent["header"];
  archive?: boolean;
}) {
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const scroll = () => setCompact(window.scrollY > 68);
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  const home = archive ? import.meta.env.BASE_URL : "";
  return (
    <nav aria-label="Main" className={compact ? "nav compact" : "nav"}>
      <a className="brand" href={`${home}#home`}>
        <img alt="" height="46" src={asset("assets/mark.svg")} width="51" />
        {header.brand}
      </a>
      <a href={archive ? "#work" : `${import.meta.env.BASE_URL}myworks/`}>
        {header.nav.work}
      </a>
      <a className="hire" href={`${home}#contact`}>
        {header.nav.contact}
      </a>
    </nav>
  );
}
