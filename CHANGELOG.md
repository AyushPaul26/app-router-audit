# Changelog

All notable changes to this project will be documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-12-20

### Added

- Zero-dependency static scanner and programmatic TypeScript API (`scanProject`, `ALL_RULES`, `parseSourceFile`).
- Transitive `'use client'` boundary graph with `tsconfig.json` `paths` alias support, `type`-only import filtering, and `'use server'` RPC boundary termination.
- Initial 13 rules covering boundaries, security, config, routing, resilience, and performance.
- CLI with `pretty`, `json`, and `github` output formats, `--fail-on`, `--rule`, `--ignore-rule`, `--list-rules`, and `--config`.
- Inline suppression comments (`app-router-audit-ignore-next-line` and `app-router-audit-ignore-file`).
- Automated test suite using `node:test` and GitHub Actions CI workflow.
