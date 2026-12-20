import type { Finding, RuleDefinition } from "../types.js";

const ALLOWED_KINDS = new Set(["async-function", "async-arrow", "type", "interface"]);

export const useServerNonAsyncExportRule: RuleDefinition = {
  id: "use-server-non-async-export",
  defaultSeverity: "error",
  category: "boundary",
  description:
    "Detects non-async runtime exports inside 'use server' files (Next.js requires all exported values to be async functions).",
  check(ctx) {
    const findings: Finding[] = [];

    for (const file of ctx.files.values()) {
      if (file.parsed.topDirective !== "use server") continue;

      for (const exp of file.parsed.exports) {
        if (ALLOWED_KINDS.has(exp.kind)) continue;
        // Skip ambiguous re-list exports (`export { action }`) to avoid false positives
        if (exp.kind === "unknown") continue;

        findings.push({
          ruleId: this.id,
          severity: this.defaultSeverity,
          category: this.category,
          file: file.relPath,
          line: exp.line,
          column: exp.column,
          message: `'use server' file exports non-async ${exp.kind} '${exp.name}'. Next.js only allows async function exports from 'use server' modules.`,
          hint: "Make the function `async`, or move constants/objects/sync helpers to a separate module without 'use server'.",
        });
      }
    }

    return findings;
  },
};
