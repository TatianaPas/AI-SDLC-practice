const { spawnSync } = require("node:child_process");

const event = JSON.parse(require("node:fs").readFileSync(0, "utf8"));

if (typeof event.stop_hook_active !== "boolean") {
  throw new Error("Expected an agentStop event with stop_hook_active.");
}

if (event.stop_hook_active) {
  process.stdout.write(JSON.stringify({ decision: "allow" }));
} else {
  if (typeof event.cwd !== "string") {
    throw new Error("Expected an agentStop event with cwd.");
  }

  const isWindows = process.platform === "win32";
  const command = isWindows ? process.env.ComSpec || "cmd.exe" : "npm";
  const args = isWindows
    ? ["/d", "/s", "/c", "npm run check:quick"]
    : ["run", "check:quick"];
  const result = spawnSync(command, args, {
    cwd: event.cwd,
    encoding: "utf8",
    maxBuffer: 8 * 1024 * 1024,
    shell: false,
    timeout: 540_000,
  });

  if (result.status === 0) {
    process.stdout.write(JSON.stringify({ decision: "allow" }));
  } else {
    const output = `${result.stdout ?? ""}${result.stderr ?? ""}`
      .trim()
      .slice(-6000);
    const failure = result.error
      ? `npm run check:quick could not complete: ${result.error.message}`
      : `npm run check:quick failed with exit code ${result.status}.`;

    process.stdout.write(
      JSON.stringify({
        decision: "block",
        reason: `${failure} Fix the checks below, then stop again.\n\n${output}`,
      }),
    );
  }
}
