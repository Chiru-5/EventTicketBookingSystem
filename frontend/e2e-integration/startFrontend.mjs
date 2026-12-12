import { spawn, spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDir = path.resolve(__dirname, "..");
const viteBin = path.join(frontendDir, "node_modules", "vite", "bin", "vite.js");
const env = {
  ...process.env,
  VITE_API_URL: process.env.VITE_API_URL || "http://127.0.0.1:5001/api",
};

const buildResult = spawnSync(
  process.execPath,
  [viteBin, "build", "--outDir", "dist-integration"],
  { cwd: frontendDir, stdio: "inherit", env }
);

if (buildResult.status !== 0) {
  process.exit(buildResult.status ?? 1);
}

const child = spawn(
  process.execPath,
  [
    viteBin,
    "preview",
    "--outDir",
    "dist-integration",
    "--host",
    "127.0.0.1",
    "--port",
    "4174",
  ],
  { cwd: frontendDir, stdio: "inherit", env }
);

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    child.kill(signal);
  });
}

child.on("exit", (code) => {
  process.exit(code ?? 0);
});
