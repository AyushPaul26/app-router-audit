import type { Finding, RuleDefinition } from "../types.js";

export const routeImgElementRule: RuleDefinition = {
  id: "route-img-element",
  defaultSeverity: "warn",
  category: "performance",
  description: "Suggests replacing raw <img> tags with next/image for automatic optimization.",
  check(ctx) {
    const findings: Finding[] = [];

    for (const file of ctx.files.values()) {
      if (!/\.(tsx|jsx)$/.test(file.relPath)) continue;
      for (const hit of file.parsed.imgLines) {
        findings.push({
          ruleId: this.id,
          severity: this.defaultSeverity,
          category: this.category,
          file: file.relPath,
          line: hit.line,
          column: hit.column,
          message: "Raw <img> element detected instead of next/image <Image>.",
          hint: "Consider using `next/image` for lazy loading, sizing, and format optimization. Suppress with `// app-router-audit-ignore-next-line route-img-element` when intentional (e.g. data URLs or email templates).",
        });
      }
    }

    return findings;
  },
};
