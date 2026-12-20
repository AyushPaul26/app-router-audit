import { matchesPackagePattern } from "../resolver.js";
import type { Finding, RuleDefinition } from "../types.js";

export const clientUnnecessaryDirectiveRule: RuleDefinition = {
  id: "client-unnecessary-directive",
  defaultSeverity: "info",
  category: "performance",
  description:
    "Flags 'use client' files with no detected hooks, event handlers, browser globals, or client-only dependencies.",
  check(ctx, config) {
    const findings: Finding[] = [];

    for (const relPath of ctx.clientEntryFiles) {
      const file = ctx.files.get(relPath);
      if (!file) continue;

      if (file.parsed.hasClientSignals) continue;

      // Keep if it imports a known client-only package (e.g. framer-motion, recharts, radix)
      const importsClientPkg = file.resolvedImports.some(
        (imp) =>
          !imp.info.isTypeOnly &&
          imp.targetRelPath === null &&
          config.clientPackages.some((pkg) => matchesPackagePattern(imp.info.specifier, pkg)),
      );
      if (importsClientPkg) continue;

      // Keep if it re-exports from or imports another explicit 'use client' file
      const importsAnotherClientEntry = file.resolvedImports.some(
        (imp) =>
          !imp.info.isTypeOnly &&
          imp.targetRelPath !== null &&
          ctx.clientEntryFiles.has(imp.targetRelPath),
      );
      if (importsAnotherClientEntry) continue;

      // Special App Router error boundaries MUST be Client Components
      if (/\/error\.(tsx|ts|jsx|js)$/.test(`/${relPath}`) || /\/global-error\.(tsx|ts|jsx|js)$/.test(`/${relPath}`)) {
        continue;
      }

      const top = file.parsed.directives.find((d) => d.isTopLevel);
      findings.push({
        ruleId: this.id,
        severity: this.defaultSeverity,
        category: this.category,
        file: file.relPath,
        line: top?.line ?? 1,
        column: top?.column ?? 1,
        message:
          "File declares 'use client' but no hooks, event handlers, browser globals, or client-only imports were detected.",
        hint: "Verify whether this module can become a Server Component to reduce client JS bundle size (ignore if it relies on a client-only library).",
      });
    }

    return findings;
  },
};
