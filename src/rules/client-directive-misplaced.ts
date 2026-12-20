import type { Finding, RuleDefinition } from "../types.js";

export const clientDirectiveMisplacedRule: RuleDefinition = {
  id: "client-directive-misplaced",
  defaultSeverity: "error",
  category: "boundary",
  description:
    "Detects 'use client' or 'use server' directives placed after imports or other statements.",
  check(ctx) {
    const findings: Finding[] = [];
    for (const file of ctx.files.values()) {
      for (const directive of file.parsed.directives) {
        if (directive.isTopLevel) continue;
        findings.push({
          ruleId: this.id,
          severity: this.defaultSeverity,
          category: this.category,
          file: file.relPath,
          line: directive.line,
          column: directive.column,
          message: `Directive '${directive.value}' must be the very first statement in the file (found at line ${directive.line}).`,
          hint: `Move '${directive.value}' to line 1 above all imports and code, or remove it if it is meant as an inline Server Action inside a Server Component function.`,
        });
      }
    }
    return findings;
  },
};
