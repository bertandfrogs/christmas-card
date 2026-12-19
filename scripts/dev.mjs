// Runs the site (Vite) and the guestbook API (Wrangler) together. Ctrl+C stops both.
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";

// Wrangler wants the built site's folder to exist, even though Vite serves the pages in development.
mkdirSync("dist", { recursive: true });

const children = [
  spawn("npx", ["wrangler", "dev", "--port", "8787", "--show-interactive-dev-session=false"], {
    stdio: ["ignore", "inherit", "inherit"],
  }),
  spawn("npx", ["vite", ...process.argv.slice(2)], { stdio: "inherit" }),
];

let stopping = false;
function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of children) child.kill("SIGTERM");
  process.exitCode = code;
}

for (const child of children) child.on("exit", (code) => stop(code ?? 0));
process.on("SIGINT", () => stop());
process.on("SIGTERM", () => stop());
