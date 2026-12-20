import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { adminApiPlugin } from "./server/admin-api";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    base: "/fikri-portfolio/",
    resolve: { tsconfigPaths: true },
    plugins: [
      adminApiPlugin({
        clientId: env.GITHUB_APP_CLIENT_ID,
        clientSecret: env.GITHUB_APP_CLIENT_SECRET,
        origin: env.ADMIN_ORIGIN || "http://127.0.0.1:3000",
      }),
      tanstackStart({ prerender: { enabled: true } }),
      viteReact(),
    ],
  };
});
