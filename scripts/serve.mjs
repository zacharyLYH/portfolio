import { spawn, spawnSync } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const port = 9992;
const viteCli = fileURLToPath(
  new URL("../node_modules/vite/bin/vite.js", import.meta.url),
);

function listeningPids() {
  const portLookup = spawnSync("lsof", ["-tiTCP:9992", "-sTCP:LISTEN"], {
    encoding: "utf8",
  });

  if (portLookup.error) {
    throw new Error(`Unable to check port ${port}: ${portLookup.error.message}`);
  }
  if (portLookup.status !== 0 && portLookup.status !== 1) {
    throw new Error(
      portLookup.stderr.trim() || `Unable to check port ${port}.`,
    );
  }

  return portLookup.stdout
    .split("\n")
    .map((listeningProcessId) => Number(listeningProcessId.trim()))
    .filter(
      (listeningProcessId) =>
        Number.isInteger(listeningProcessId) && listeningProcessId > 0,
    );
}

async function stopExistingServer() {
  const listeningProcessIds = listeningPids();
  for (const listeningProcessId of listeningProcessIds) {
    process.kill(listeningProcessId, "SIGTERM");
    console.log(
      `Stopped process ${listeningProcessId} listening on port ${port}.`,
    );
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
  const buildProcess = npmCli
    ? spawnSync(process.execPath, [npmCli, "run", "build"], { stdio: "inherit" })
    : spawnSync("npm", ["run", "build"], { stdio: "inherit" });

  if (buildProcess.error) throw buildProcess.error;
  if (buildProcess.status !== 0) process.exit(buildProcess.status ?? 1);
}

await stopExistingServer();
build();

console.log(`Serving production build at http://127.0.0.1:${port}`);
const previewServer = spawn(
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

previewServer.on("error", (error) => {
  console.error(`Unable to start Vite preview: ${error.message}`);
  process.exitCode = 1;
});

previewServer.on("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exitCode = code ?? 1;
});
