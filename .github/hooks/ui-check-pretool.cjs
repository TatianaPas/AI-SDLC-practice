const path = require("node:path");
const event = JSON.parse(require("node:fs").readFileSync(0, "utf8"));

if (typeof event.toolName !== "string" || !event.toolArgs) {
  throw new Error("Expected a preToolUse event with toolName and toolArgs.");
}

const toolName = event.toolName.split(/[./]/).at(-1).toLowerCase();
const screenshotTools = new Set(["browser_take_screenshot", "screenshotpage"]);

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

function isScreenshotPath(value) {
  const screenshotDirectory = path.resolve(".playwright-mcp");
  const target = path.resolve(value);
  return (
    target.startsWith(`${screenshotDirectory}${path.sep}`) &&
    path.extname(target).toLowerCase() === ".png"
  );
}

const screenshotPaths = targetPaths(event.toolArgs);
if (
  screenshotTools.has(toolName) &&
  (!screenshotPaths.some(isScreenshotPath) ||
    (event.toolArgs.type !== undefined && event.toolArgs.type !== "png"))
) {
  process.stdout.write(
    JSON.stringify({
      permissionDecision: "deny",
      permissionDecisionReason:
        "UI-check screenshots must be saved as PNG files under .playwright-mcp/.",
    }),
  );
} else {
  process.stdout.write("{}");
}
