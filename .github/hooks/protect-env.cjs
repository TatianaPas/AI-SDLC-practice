const event = JSON.parse(require("node:fs").readFileSync(0, "utf8"));

if (typeof event.toolName !== "string" || !event.toolArgs) {
  throw new Error("Expected a preToolUse event with toolName and toolArgs.");
}

const toolName = event.toolName.split(".").at(-1).toLowerCase();
const args = event.toolArgs;
const commandTools = new Set([
  "bash",
  "execute_command",
  "powershell",
  "run_in_terminal",
  "shell",
  "terminal",
]);

function isEnvPath(value) {
  return /(?:^|[\\/])\.env$/i.test(value.trim().replace(/^["']|["']$/g, ""));
}

function containsEnvReference(value) {
  return /(?:^|[\s"'=\\/])\.env(?=$|[\s"'\\/:,;])/i.test(value);
}

function targetPaths(value) {
  if (Array.isArray(value)) {
    return value.flatMap(targetPaths);
  }
  if (typeof value !== "object" || value === null) {
    return [];
  }

  return Object.entries(value).flatMap(([key, child]) => {
    if (
      /^(file|file_path|filepath|filename|file_name|path|target|target_path)$/i.test(
        key,
      )
    ) {
      return typeof child === "string" ? [child] : [];
    }
    return targetPaths(child);
  });
}

function patchTargets(value) {
  return (
    value
      .match(/^\*\*\*\s+(?:(?:Update|Add|Delete) File|Move to):\s*(.+?)\s*$/gm)
      ?.map((line) => line.replace(/^\*\*\*\s+.*?:\s*/, "")) ?? []
  );
}

function strings(value) {
  if (typeof value === "string") {
    return [value];
  }
  if (Array.isArray(value)) {
    return value.flatMap(strings);
  }
  if (typeof value === "object" && value !== null) {
    return Object.values(value).flatMap(strings);
  }
  return [];
}

const paths = [
  ...targetPaths(args),
  ...(toolName.includes("patch") ? strings(args).flatMap(patchTargets) : []),
];
const targetsEnv = paths.some(isEnvPath);
const commandReferencesEnv =
  commandTools.has(toolName) && strings(args).some(containsEnvReference);

if (targetsEnv || commandReferencesEnv) {
  process.stdout.write(
    JSON.stringify({
      permissionDecision: "deny",
      permissionDecisionReason:
        "Access to .env is blocked by the workspace hook.",
    }),
  );
} else {
  process.stdout.write("{}");
}
