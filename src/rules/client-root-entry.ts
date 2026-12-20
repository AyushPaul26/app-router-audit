import path from "node:path";
import type { Finding, RuleDefinition } from "../types.js";

export const clientRootEntryRule: RuleDefinition = {
  id: "client-root-entry",
  defaultSeverity: "warn",
  category: "performance",
  description:
    "Flags page/layout files marked 'use client', which push the entire route subtree into the client bundle.",
  check(ctx) {
    const findings: Finding[] = [];
    if (!ctx.appDirRelPath) return findings;

    const prefix = `${ctx.appDirRelPath}/`;
    for (const file of ctx.files.values()) {
      if (!file.relPath.startsWith(prefix)) continue;
      if (file.parsed.topDirective !== "use client") continue;

      const base = path.posix.basename(file.relPath);
      const isPage = /^page\.(tsx|ts|jsx|js)$/.test(base);
      const isLayout = /^layout\.(tsx|ts|jsx|js)$/.test(base);
      if (!isPage && !isLayout) continue;

      const top = file.parsed.directives.find((d) => d.isTopLevel);
      findings.push({
        ruleId: this.id,
        severity: this.defaultSeverity,
        category: this.category,
        file: file.relPath,
        line: top?.line ?? 1,
        column: top?.column ?? 1,
        message: `Route entry '${base}' is marked 'use client', opting the entire subtree into client-side bundling.`,
        hint: "Keep layout.tsx and page.tsx as Server Components and extract only the interactive parts into dedicated child Client Components.",
      });
    }
    return findings;
  },
};
