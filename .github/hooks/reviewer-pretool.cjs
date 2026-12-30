const event = JSON.parse(require("node:fs").readFileSync(0, "utf8"));

if (typeof event.toolName !== "string" || !event.toolArgs) {
  throw new Error("Expected a preToolUse event with toolName and toolArgs.");
}

const toolName = event.toolName.split(/[./]/).at(-1).toLowerCase();
const commandTools = new Set([
  "bash",
  "execute",
  "execute_command",
  "powershell",
  "run_in_terminal",
  "shell",
  "terminal",
]);

function commands(value) {
  if (typeof value === "object" && value !== null) {
    return Object.entries(value).flatMap(([key, child]) => {
      if (/^(command|cmd|script)$/i.test(key) && typeof child === "string") {
        return [child];
      }
      return commands(child);
    });
  }
  return [];
}

function isReadOnlyGitCommand(command) {
  const normalized = command.trim().replace(/\s+/g, " ");
  return (
    /^git (?:--no-pager )?diff(?: main\.\.\.HEAD| --cached)?$/.test(
      normalized,
    ) ||
    /^git (?:--no-pager )?log main\.\.HEAD$/.test(normalized) ||
    /^git (?:--no-pager )?show (?:[0-9a-f]{7,40}|HEAD|main)$/i.test(
      normalized,
    ) ||
    /^git status --short$/.test(normalized)
  );
}

const commandArgs = commands(event.toolArgs);
if (
  (commandTools.has(toolName) || commandArgs.length > 0) &&
  (commandArgs.length !== 1 || !isReadOnlyGitCommand(commandArgs[0]))
) {
  process.stdout.write(
    JSON.stringify({
      permissionDecision: "deny",
      permissionDecisionReason:
        "The reviewer may run only allowlisted read-only Git inspection commands.",
    }),
  );
} else {
  process.stdout.write("{}");
}
