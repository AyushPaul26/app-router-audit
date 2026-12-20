import type { Finding, RuleDefinition } from "../types.js";

const SERVER_ONLY_EXPORTS = new Set([
  "metadata",
  "generateMetadata",
  "viewport",
  "generateViewport",
]);

export const clientMetadataExportRule: RuleDefinition = {
  id: "client-metadata-export",
  defaultSeverity: "error",
  category: "boundary",
  description:
    "Detects metadata/viewport exports inside 'use client' modules (unsupported in Next.js App Router).",
  check(ctx) {
    const findings: Finding[] = [];
    for (const file of ctx.files.values()) {
      if (file.parsed.topDirective !== "use client") continue;
      for (const exp of file.parsed.exports) {
        if (!SERVER_ONLY_EXPORTS.has(exp.name)) continue;
        if (exp.kind === "type" || exp.kind === "interface") continue;
        findings.push({
          ruleId: this.id,
          severity: this.defaultSeverity,
          category: this.category,
          file: file.relPath,
          line: exp.line,
          column: exp.column,
          message: `'use client' module exports '${exp.name}', which is only supported in Server Components.`,
          hint: "Move the interactive UI into a child Client Component and keep the page/layout as a Server Component exporting metadata/viewport.",
        });
      }
    }
    return findings;
  },
};
