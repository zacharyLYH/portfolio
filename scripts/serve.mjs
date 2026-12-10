import { spawn, spawnSync } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const port = 9992;
const viteCli = fileURLToPath(
  new URL("../node_modules/vite/bin/vite.js", import.meta.url),
);

function listeningPids() {
  const result = spawnSync("lsof", ["-tiTCP:9992", "-sTCP:LISTEN"], {
    encoding: "utf8",
  });

  if (result.error) {
    throw new Error(`Unable to check port ${port}: ${result.error.message}`);
  }
  if (result.status !== 0 && result.status !== 1) {
    throw new Error(result.stderr.trim() || `Unable to check port ${port}.`);
  }

  return result.stdout
    .split("\n")
    .map((pid) => Number(pid.trim()))
    .filter((pid) => Number.isInteger(pid) && pid > 0);
}

async function stopExistingServer() {
  const pids = listeningPids();
  for (const pid of pids) {
    process.kill(pid, "SIGTERM");
    console.log(`Stopped process ${pid} listening on port ${port}.`);
  }

  for (let attempt = 0; attempt < 50 && listeningPids().length; attempt += 1) {
    await delay(100);
  }

  if (listeningPids().length) {
    throw new Error(`Port ${port} is still in use after stopping its listener.`);
  }
}

function build() {
  const npmCli = process.env.npm_execpath;
  const result = npmCli
    ? spawnSync(process.execPath, [npmCli, "run", "build"], { stdio: "inherit" })
    : spawnSync("npm", ["run", "build"], { stdio: "inherit" });

  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

await stopExistingServer();
build();

console.log(`Serving production build at http://127.0.0.1:${port}`);
const server = spawn(
  process.execPath,
  [
    viteCli,
    "preview",
    "--host",
    "127.0.0.1",
    "--port",
    String(port),
    "--strictPort",
    "--bypass-lock",
  ],
  { stdio: "inherit" },
);

server.on("error", (error) => {
  console.error(`Unable to start Vite preview: ${error.message}`);
  process.exitCode = 1;
});

server.on("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exitCode = code ?? 1;
});
