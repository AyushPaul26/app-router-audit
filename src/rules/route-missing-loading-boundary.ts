import path from "node:path";
import type { Finding, ProjectContext, RuleDefinition } from "../types.js";

function hasAncestorLoading(ctx: ProjectContext, startDir: string): boolean {
  if (!ctx.appDirRelPath) return false;
  let current = startDir;
  while (true) {
    const entry = ctx.routes.get(current);
    if (entry && entry.loadingFile) return true;
    if (current === ctx.appDirRelPath) break;
    const parent = path.posix.dirname(current);
    if (parent === current || !parent.startsWith(ctx.appDirRelPath)) break;
    current = parent;
  }
  return false;
}

export const routeMissingLoadingBoundaryRule: RuleDefinition = {
  id: "route-missing-loading-boundary",
  defaultSeverity: "info",
  category: "resilience",
  description:
    "Reports async App Router page components that lack a loading.tsx fallback in their segment or any ancestor segment.",
  check(ctx) {
    const findings: Finding[] = [];
    for (const route of ctx.routes.values()) {
      if (!route.pageFile) continue;
      const page = ctx.files.get(route.pageFile);
      if (!page || !page.parsed.hasAsyncDefaultExport) continue;
      if (hasAncestorLoading(ctx, route.dirRelPath)) continue;

      findings.push({
        ruleId: this.id,
        severity: this.defaultSeverity,
        category: this.category,
        file: route.pageFile,
        line: 1,
        column: 1,
        message: `Async Server Component page '${route.pageFile}' has no loading.tsx boundary in its segment or parent segments.`,
        hint: "Add a loading.tsx file (or wrap slow sections in <Suspense>) so users see immediate streaming feedback during navigation.",
      });
    }
    return findings;
  },
};
