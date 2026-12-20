import path from "node:path";
import type { Finding, ProjectContext, RuleDefinition } from "../types.js";

function hasAncestorFile(
  ctx: ProjectContext,
  startDir: string,
  field: "errorFile" | "loadingFile",
): boolean {
  if (!ctx.appDirRelPath) return false;
  let current = startDir;
  while (true) {
    const entry = ctx.routes.get(current);
    if (entry && entry[field]) return true;
    if (current === ctx.appDirRelPath) break;
    const parent = path.posix.dirname(current);
    if (parent === current || !parent.startsWith(ctx.appDirRelPath)) break;
    current = parent;
  }
  return false;
}

export const routeMissingErrorBoundaryRule: RuleDefinition = {
  id: "route-missing-error-boundary",
  defaultSeverity: "info",
  category: "resilience",
  description:
    "Reports App Router pages that lack an error.tsx boundary in their segment or any ancestor segment.",
  check(ctx) {
    const findings: Finding[] = [];
    for (const route of ctx.routes.values()) {
      if (!route.pageFile) continue;
      if (hasAncestorFile(ctx, route.dirRelPath, "errorFile")) continue;

      findings.push({
        ruleId: this.id,
        severity: this.defaultSeverity,
        category: this.category,
        file: route.pageFile,
        line: 1,
        column: 1,
        message: `Route '${route.dirRelPath}' has no error.tsx boundary in its segment or any parent segment up to '${ctx.appDirRelPath}'.`,
        hint: "Add an error.tsx Client Component boundary (at least at the app root or key route segments) to gracefully recover from runtime errors.",
      });
    }
    return findings;
  },
};
