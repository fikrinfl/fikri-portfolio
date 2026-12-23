import { createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
// biome-ignore lint/correctness/noUnresolvedImports: Vite resolves the ?url stylesheet import.
import appCss from "../styles.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#ffffff" },
      {
        name: "description",
        content:
          "Portfolio Nurul Iman Fikri Naufal — video, motion, fotografi, dan desain. Karya terpilih 2021–2026.",
      },
      { title: "Fikri Naufal — Video, Motion, Desain & Fotografi" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: "https://api.fontshare.com/v2/css?f[]=satoshi@300,301,400,401,500,501,700,701,900,901&display=swap",
      },
      { rel: "stylesheet", href: appCss },
    ],
  }),
  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}
