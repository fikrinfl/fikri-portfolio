import { spawnSync } from "node:child_process";

const session = "fikri-porto-e2e";
const bin = `${process.cwd()}/node_modules/.bin/agent-browser`;
const baseUrl = new URL(
  process.env.E2E_BASE_URL ?? "http://127.0.0.1:3000/fikri-portfolio/"
);
const run = (...args: string[]) => {
  const result = spawnSync(bin, ["--session", session, ...args], {
    encoding: "utf8",
  });
  if (result.status !== 0) {
    throw new Error(
      `${args.join(" ")} failed: ${result.stderr || result.stdout}`
    );
  }
  return result.stdout;
};

try {
  run("open", baseUrl.toString());
  run("wait", "--text", "Fikri Naufal");
  let snapshot = run("snapshot");
  if (
    !(
      snapshot.includes("Fikri Naufal") &&
      snapshot.includes("Dinas Lingkungan Hidup")
    )
  ) {
    throw new Error("Hero or featured content missing");
  }
  run("find", "role", "button", "click", "--name", "Motion", "--exact");
  run("wait", "--text", "eRISPRO");
  snapshot = run("snapshot", "-i");
  if (!snapshot.includes("eRISPRO") || snapshot.includes("Drone Show Indo")) {
    throw new Error("Motion filter did not reveal the correct project");
  }
  run("find", "role", "button", "click", "--name", "All Work");
  run("find", "role", "button", "click", "--name", "Drone Show Indo");
  run("wait", "--text", "1.5 million views");
  snapshot = run("snapshot");
  if (
    !(snapshot.includes("dialog") && snapshot.includes("Tutup detail proyek"))
  ) {
    throw new Error("Project detail dialog did not open");
  }
  const isModal = run(
    "eval",
    'document.querySelector(".project-dialog")?.matches(":modal")'
  );
  if (!isModal.includes("true")) {
    throw new Error("Project details must open as a modal dialog");
  }
  run("find", "role", "button", "click", "--name", "Tutup detail proyek");
  run("find", "role", "link", "click", "--name", "More Projects");
  run("wait", "--text", "Work Archive");
  run("wait", "--text", "Liputan Foto Jurnalistik");
  run("find", "role", "link", "click", "--name", "Let’s Collaborate!");
  run("wait", "--url", "**/#contact");
  run("open", new URL("admin/", baseUrl).toString());
  run("wait", "--text", "Buat token GitHub");
  snapshot = run("snapshot", "-i");
  if (
    !(
      snapshot.includes("Buat token GitHub") &&
      snapshot.includes("Fine-grained token")
    )
  ) {
    throw new Error("Admin access instructions or token field missing");
  }
  console.log(
    "E2E passed: portfolio route, filtering, details, navigation, and admin login gate."
  );
} finally {
  try {
    run("close");
  } catch {
    // Best-effort cleanup if browser startup failed.
  }
}
