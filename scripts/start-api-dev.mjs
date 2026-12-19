import { spawn } from "node:child_process";

const healthUrl = "http://127.0.0.1:8000/api/health";
const startCommand = [
  "run",
  "python",
  "-m",
  "uvicorn",
  "backend.app.main:app",
  "--reload",
  "--port",
  "8000",
];

async function main() {
  let response;
  try {
    response = await fetch(healthUrl, { signal: AbortSignal.timeout(1000) });
  } catch {
    startApi();
    return;
  }

  let health;
  try {
    health = await response.json();
  } catch {
    throw new Error(`Port 8000 responded but ${healthUrl} did not return JSON`);
  }
  if (!response.ok || health.status !== "ok") {
    throw new Error(`Port 8000 is occupied by a service that is not Accountable`);
  }

  console.log("[api] Reusing the healthy API already running on port 8000");
  await new Promise((resolve) => {
    const keepAlive = setInterval(() => {}, 60_000);
    const stopWaiting = () => {
      clearInterval(keepAlive);
      resolve();
    };
    process.once("SIGINT", stopWaiting);
    process.once("SIGTERM", stopWaiting);
  });
}

function startApi() {
  console.log("[api] Starting the API with the project Python environment");
  const api = spawn("uv", startCommand, { stdio: "inherit" });
  for (const signal of ["SIGINT", "SIGTERM"]) {
    process.once(signal, () => api.kill(signal));
  }
  api.on("error", (error) => {
    console.error(`[api] Could not start uv: ${error.message}`);
    process.exitCode = 1;
  });
  api.on("exit", (code) => {
    process.exitCode = code ?? 1;
  });
}

main().catch((error) => {
  console.error(`[api] ${error.message}`);
  process.exitCode = 1;
});
