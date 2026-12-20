import type { Finding, RuleDefinition } from "../types.js";

const SECRET_PATTERNS = [
  /(?:^|_)SECRET(?:_|$)/,
  /(?:^|_)PASSWORD(?:_|$)/,
  /(?:^|_)PASSWD(?:_|$)/,
  /PRIVATE_KEY/,
  /SERVICE_ROLE/,
  /DATABASE_URL/,
  /POSTGRES(?:QL)?_URL/,
  /MONGO(?:DB)?_URI/,
  /REDIS_URL/,
  /ACCESS_TOKEN/,
  /REFRESH_TOKEN/,
  /AUTH_TOKEN/,
  /BEARER_TOKEN/,
  /CLIENT_SECRET/,
  /API_SECRET/,
  /WEBHOOK_SECRET/,
  /JWT_SECRET/,
  /ENCRYPTION_KEY/,
  /SIGNING_KEY/,
  /SMTP_PASS/,
];

const SAFE_PUBLIC_PATTERNS = [/PUBLISHABLE_KEY/, /ANON_KEY/, /SITE_KEY/, /PUBLIC_KEY/];

function looksLikeSecretPublicEnv(name: string): boolean {
  if (!name.startsWith("NEXT_PUBLIC_")) return false;
  if (SAFE_PUBLIC_PATTERNS.some((re) => re.test(name))) return false;
  return SECRET_PATTERNS.some((re) => re.test(name));
}

export const envPublicSecretNameRule: RuleDefinition = {
  id: "env-public-secret-name",
  defaultSeverity: "error",
  category: "security",
  description:
    "Flags NEXT_PUBLIC_* environment variable names that appear to hold private secrets or credentials.",
  check(ctx) {
    const findings: Finding[] = [];

    for (const file of ctx.files.values()) {
      const seen = new Set<string>();
      for (const usage of file.parsed.envUsages) {
        if (!looksLikeSecretPublicEnv(usage.name)) continue;
        const key = `${usage.name}:${usage.line}`;
        if (seen.has(key)) continue;
        seen.add(key);

        findings.push({
          ruleId: this.id,
          severity: this.defaultSeverity,
          category: this.category,
          file: file.relPath,
          line: usage.line,
          column: usage.column,
          message: `Environment variable '${usage.name}' uses the NEXT_PUBLIC_ prefix, which exposes its value to client bundles.`,
          hint: "Remove the NEXT_PUBLIC_ prefix and access this variable exclusively on the server (Server Components, Route Handlers, or Server Actions). Rotate the secret if it was already deployed.",
        });
      }
    }

    return findings;
  },
};
