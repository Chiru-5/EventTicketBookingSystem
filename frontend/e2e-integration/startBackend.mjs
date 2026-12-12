import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendDir = path.resolve(__dirname, "../../backend");
const backendRequire = createRequire(path.join(backendDir, "package.json"));

const dotenv = backendRequire("dotenv");
dotenv.config({ path: path.join(backendDir, ".env.test"), quiet: true });

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  console.error("DATABASE_URL is missing from backend/.env.test");
  process.exit(1);
}

const dbName = new URL(dbUrl).pathname.replace(/^\//, "");
if (dbName !== "evently_e2e_test") {
  console.error(
    `Refusing to start integration backend against "${dbName}". Expected "evently_e2e_test".`
  );
  process.exit(1);
}

const tsxCli = path.join(backendDir, "node_modules", "tsx", "dist", "cli.mjs");
const serverEntry = path.join(backendDir, "src", "server.ts");

const child = spawn(process.execPath, [tsxCli, serverEntry], {
  cwd: backendDir,
  stdio: "inherit",
  env: {
    ...process.env,
    PORT: process.env.PORT || "5001",
    CORS_ORIGIN: process.env.CORS_ORIGIN || "http://127.0.0.1:4174",
    NODE_ENV: "test",
  },
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    child.kill(signal);
  });
}

child.on("exit", (code) => {
  process.exit(code ?? 0);
});
