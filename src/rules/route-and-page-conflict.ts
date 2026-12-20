import type { Finding, RuleDefinition } from "../types.js";

export const routeAndPageConflictRule: RuleDefinition = {
  id: "route-and-page-conflict",
  defaultSeverity: "error",
  category: "routing",
  description:
    "Detects route directories containing both page.* and route.* files (build conflict in Next.js App Router).",
  check(ctx) {
    const findings: Finding[] = [];
    for (const route of ctx.routes.values()) {
      if (!route.pageFile || !route.routeFile) continue;
      findings.push({
        ruleId: this.id,
        severity: this.defaultSeverity,
        category: this.category,
        file: route.routeFile,
        line: 1,
        column: 1,
        message: `Directory '${route.dirRelPath}' contains both '${route.pageFile}' and '${route.routeFile}'.`,
        hint: "A single App Router segment cannot expose both a UI page and a Route Handler. Move the API handler to a sibling segment (e.g. `api/.../route.ts`).",
      });
    }
    return findings;
  },
};
