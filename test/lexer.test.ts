import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { maskSource, parseSourceFile } from "../src/lexer.js";

describe("lexer", () => {
  it("preserves URLs inside strings and ignores JSX apostrophes", () => {
    const source = [
      "const url = 'https://example.com/api';",
      "export function Banner() {",
      "  return <div>Don't break this line</div>;",
      "}",
      "// commented out <img src='x' />",
      "<img src='/real.png' alt='ok' />",
    ].join("\n");

    const parsed = parseSourceFile(source);
    assert.equal(parsed.imgLines.length, 1);
    assert.equal(parsed.imgLines[0]?.line, 6);
  });

  it("extracts env vars inside template interpolations and ignores comments", () => {
    const source = [
      "// process.env.COMMENTED_OUT",
      "const sample = 'process.env.IN_A_STRING';",
      "const endpoint = `${process.env.API_BASE_URL}/v1`;",
      "const token = process.env['SERVICE_TOKEN'];",
    ].join("\n");

    const { codeOnly } = maskSource(source);
    assert.match(codeOnly, /process\.env\.API_BASE_URL/);

    const parsed = parseSourceFile(source);
    assert.deepEqual(
      parsed.envUsages.map((u) => u.name),
      ["API_BASE_URL", "SERVICE_TOKEN"],
    );
  });

  it("distinguishes top-level, misplaced, and inline 'use server' directives", () => {
    const validTop = "// leading comment\n'use client';\nimport React from 'react';\n";
    assert.equal(parseSourceFile(validTop).topDirective, "use client");
    assert.equal(parseSourceFile(validTop).directives[0]?.isTopLevel, true);

    const misplaced = "import React from 'react';\n'use client';\n";
    const parsedMisplaced = parseSourceFile(misplaced);
    assert.equal(parsedMisplaced.topDirective, null);
    assert.equal(parsedMisplaced.directives.length, 1);
    assert.equal(parsedMisplaced.directives[0]?.isTopLevel, false);

    const inlineServerAction = [
      "export default function Page() {",
      "  async function submit() {",
      "    'use server';",
      "    return true;",
      "  }",
      "  return <form action={submit} />;",
      "}",
    ].join("\n");
    assert.equal(parseSourceFile(inlineServerAction).directives.length, 0);
  });

  it("classifies type-only vs runtime imports accurately", () => {
    const source = [
      "import type { Foo } from 'server-only';",
      "import { type Bar, type Baz } from './types';",
      "import { type Quux, helper } from './mixed';",
      "import 'reflect-metadata';",
      "export * from './a';",
    ].join("\n");

    const parsed = parseSourceFile(source);
    assert.equal(parsed.imports.find((i) => i.specifier === "server-only")?.isTypeOnly, true);
    assert.equal(parsed.imports.find((i) => i.specifier === "./types")?.isTypeOnly, true);
    assert.equal(parsed.imports.find((i) => i.specifier === "./mixed")?.isTypeOnly, false);
    assert.equal(parsed.imports.find((i) => i.specifier === "reflect-metadata")?.isTypeOnly, false);
    assert.equal(parsed.imports.find((i) => i.specifier === "./a")?.isWildcardReexport, true);
  });

  it("parses exports and async arrow server actions", () => {
    const source = [
      "'use server';",
      "export type Input = { id: string };",
      "export async function createItem() {}",
      "export const updateItem = async (id: string) => id;",
      "export const SYNC_VALUE = 42;",
      "export function syncHelper() {}",
    ].join("\n");

    const parsed = parseSourceFile(source);
    const byName = new Map(parsed.exports.map((e) => [e.name, e.kind]));
    assert.equal(byName.get("Input"), "type");
    assert.equal(byName.get("createItem"), "async-function");
    assert.equal(byName.get("updateItem"), "async-arrow");
    assert.equal(byName.get("SYNC_VALUE"), "const");
    assert.equal(byName.get("syncHelper"), "function");
  });
});
