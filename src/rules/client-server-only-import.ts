import { matchesPackagePattern } from "../resolver.js";
import type { Finding, RuleDefinition } from "../types.js";

export const clientServerOnlyImportRule: RuleDefinition = {
  id: "client-server-only-import",
  defaultSeverity: "error",
  category: "boundary",
  description:
    "Detects direct or transitive imports of server-only modules from 'use client' entry files.",
  check(ctx, config) {
    const findings: Finding[] = [];

    for (const [relPath, chain] of ctx.clientReachableFrom.entries()) {
      const file = ctx.files.get(relPath);
      if (!file) continue;

      for (const imp of file.resolvedImports) {
        if (imp.info.isTypeOnly) continue;
        if (imp.targetRelPath !== null) continue; // local import, not an external package

        const matchedPackage = config.serverOnlyPackages.find((pkg) =>
          matchesPackagePattern(imp.info.specifier, pkg),
        );
        if (!matchedPackage) continue;

        const fullChain = [...chain, imp.info.specifier];
        const isDirect = chain.length === 1;
        const entryFile = chain[0]!;

        findings.push({
          ruleId: this.id,
          severity: this.defaultSeverity,
          category: this.category,
          file: entryFile,
          line: isDirect ? imp.info.line : 1,
          column: isDirect ? imp.info.column : 1,
          message: isDirect
            ? `'use client' module imports server-only package '${imp.info.specifier}'.`
            : `'use client' module transitively imports server-only package '${imp.info.specifier}' via ${fullChain.join(" -> ")}.`,
          hint: isDirect
            ? "Move this logic to a Server Component, Route Handler, or 'use server' action, or use `import type` if only types are needed."
            : `Break the import chain at '${relPath}:${imp.info.line}' by separating server helpers from shared client-safe utilities.`,
          chain: fullChain,
        });
      }
    }

    return findings;
  },
};
