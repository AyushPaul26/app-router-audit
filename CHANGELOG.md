# Changelog

All notable changes to this project will be documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.4.0] - 2026-12-22

### Added

- New `route-missing-default-export` rule (`error`, `routing`): detects App Router `page.*` and `layout.*` files missing a runtime default export (handles named default exports and ignores comments). Contributed by [@olaf6630](https://github.com/olaf6630) in [#25](https://github.com/MikeiasYuri/app-router-audit/pull/25).
- New `client-route-segment-config` rule (`error`, `boundary`): flags `'use client'` App Router files (`page.*`, `layout.*`, `route.*`) exporting Next.js route segment config constants. Contributed by [@olaf6630](https://github.com/olaf6630) in [#26](https://github.com/MikeiasYuri/app-router-audit/pull/26).
- New `route-metadata-in-route-handler` rule (`warn`, `routing`): flags App Router `route.*` files exporting `metadata`, `generateMetadata`, or `viewport`. Contributed by [@olaf6630](https://github.com/olaf6630) in [#27](https://github.com/MikeiasYuri/app-router-audit/pull/27).
- `--quiet` (`-q`) CLI flag to print only `error` findings while preserving summaries and `--fail-on` exit codes. Contributed by [@olaf6630](https://github.com/olaf6630) in [#24](https://github.com/MikeiasYuri/app-router-audit/pull/24).
- `--format compact` (`-f compact`) CLI output format printing one single-line entry per finding (strips newlines, respects `--quiet`, emits nothing when empty). Contributed by [@Eljees](https://github.com/Eljees) in [#36](https://github.com/MikeiasYuri/app-router-audit/pull/36).
- Added 10 strictly Node-only `node:*` builtins (`node:os`, `node:http`, `node:https`, `node:zlib`, `node:async_hooks`, `node:v8`, `node:vm`, `node:module`, `node:perf_hooks`, `node:diagnostics_channel`) to `DEFAULT_SERVER_ONLY_PACKAGES`. Contributed by [@Song-d-s](https://github.com/Song-d-s) in [#35](https://github.com/MikeiasYuri/app-router-audit/pull/35).
- Unit test suite for `loadConfig` in `test/config.test.ts`. Contributed by [@olaf6630](https://github.com/olaf6630) in [#23](https://github.com/MikeiasYuri/app-router-audit/pull/23).

### Fixed

- Ignored `export type` and `export interface` HTTP method names in `route-api-missing-http-export`. Contributed by [@olaf6630](https://github.com/olaf6630) in [#22](https://github.com/MikeiasYuri/app-router-audit/pull/22).

## [0.3.0] - 2026-12-22

### Added

- `--init` CLI flag to generate a starter `app-router-audit.config.json` (uses `flag: "wx"` so existing files are never overwritten). Contributed by [@brevitywithorion](https://github.com/brevitywithorion) in [#9](https://github.com/MikeiasYuri/app-router-audit/pull/9).
- New `route-api-missing-http-export` rule (`error`, `routing`): detects App Router `route.*` files exporting no HTTP method handler. Contributed by [@brevitywithorion](https://github.com/brevitywithorion) in [#10](https://github.com/MikeiasYuri/app-router-audit/pull/10).
- New `client-async-component` rule (`error`, `boundary`): detects `async` components exported from `'use client'` modules. Contributed by [@brevitywithorion](https://github.com/brevitywithorion) in [#11](https://github.com/MikeiasYuri/app-router-audit/pull/11).
- New `client-heavy-package-import` rule (`warn`, `performance`): warns when a `'use client'` module (directly or transitively) imports the root `lodash` or `moment` entry. Contributed by [@brevitywithorion](https://github.com/brevitywithorion) in [#12](https://github.com/MikeiasYuri/app-router-audit/pull/12).
- New `route-missing-metadata` rule (`info`, `config`): reports Server Component `page.*` files where neither the page nor any ancestor `layout.*` exports `metadata` or `generateMetadata`. Contributed by [@brevitywithorion](https://github.com/brevitywithorion) in [#13](https://github.com/MikeiasYuri/app-router-audit/pull/13).
- New `route-duplicate-dynamic-param` rule (`error`, `routing`): detects conflicting dynamic segment parameter names at the same URL prefix (ignoring route groups, parallel slots, and private folders). Contributed by [@Eljees](https://github.com/Eljees) in [#14](https://github.com/MikeiasYuri/app-router-audit/pull/14).

### Fixed

- Restored `route-missing-metadata` unit tests in `test/scanner.test.ts` that were dropped during conflict resolution on [#13](https://github.com/MikeiasYuri/app-router-audit/pull/13).

## [0.2.0] - 2026-12-21

### Added

- New `route-missing-not-found` rule (`info`, `resilience`): reports App Router projects with `page.*` routes that lack a root `not-found.tsx`/`not-found.jsx` (skips API-only apps without page routes and projects with no App Router directory). Contributed by [@sapeya-dev](https://github.com/sapeya-dev) in [#4](https://github.com/MikeiasYuri/app-router-audit/pull/4).
- Track `notFoundFile` on `RouteEntry` in `src/types.ts` and `buildRoutes()` in `src/scanner.ts`.

## [0.1.1] - 2026-12-20

### Fixed

- Automatically skip simple directory/path entries listed in `.gitignore`, minified `*.min.(m|c)js` files, and custom Next.js build output directories (detected via `BUILD_ID`, `server/`, and `static/`).
- Ignore internal Next.js runtime environment prefixes (`NEXT_PRIVATE_`, `NEXT_OTEL_`, `__NEXT_`) in `env-missing-from-example`.
- Significantly faster scans on projects with custom build output directories.

## [0.1.0] - 2026-12-20

### Added

- Zero-dependency static scanner and programmatic TypeScript API (`scanProject`, `ALL_RULES`, `parseSourceFile`).
- Transitive `'use client'` boundary graph with `tsconfig.json` `paths` alias support, `type`-only import filtering, and `'use server'` RPC boundary termination.
- Initial 13 rules covering boundaries, security, config, routing, resilience, and performance.
- CLI with `pretty`, `json`, and `github` output formats, `--fail-on`, `--rule`, `--ignore-rule`, `--list-rules`, and `--config`.
- Inline suppression comments (`app-router-audit-ignore-next-line` and `app-router-audit-ignore-file`).
- Automated test suite using `node:test` and GitHub Actions CI workflow.
