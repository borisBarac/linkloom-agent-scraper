import { mkdtempSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, beforeEach, expect, test } from "vitest";
import { isMainModule } from "./process";

const originalArgv1 = process.argv[1];

const setArgv1 = (value: string | undefined): void => {
  if (value === undefined) {
    delete process.argv[1];
  } else {
    process.argv[1] = value;
  }
};

beforeEach(() => {
  // Ensure a clean argv[1] baseline before each case.
  process.argv[1] = originalArgv1;
});

afterEach(() => {
  process.argv[1] = originalArgv1;
});

test("returns false when argv[1] is missing", () => {
  setArgv1(undefined);
  expect(isMainModule("file:///nonexistent/entry.ts")).toBe(false);
});

test("returns true when caller URL matches argv[1]", () => {
  const dir = mkdtempSync(join(tmpdir(), "isMainModule-"));
  const entryPath = join(dir, "entry.ts");
  writeFileSync(entryPath, "");
  const entryUrl = pathToFileURL(entryPath).href;

  setArgv1(entryPath);
  expect(isMainModule(entryUrl)).toBe(true);
});

test("resolves symlinks so a bin symlink matches the realpathed entry", () => {
  const dir = mkdtempSync(join(tmpdir(), "isMainModule-symlink-"));
  const target = join(dir, "real-entry.js");
  const link = join(dir, "bin-link");
  writeFileSync(target, "");
  symlinkSync(target, link);

  setArgv1(link);
  // import.meta.url style href points at the resolved target file.
  expect(isMainModule(pathToFileURL(target).href)).toBe(true);
});

test("returns false for an unrelated caller URL", () => {
  const dir = mkdtempSync(join(tmpdir(), "isMainModule-unrelated-"));
  const entryPath = join(dir, "entry.ts");
  const otherPath = join(dir, "other.ts");
  writeFileSync(entryPath, "");
  writeFileSync(otherPath, "");

  setArgv1(entryPath);
  expect(isMainModule(pathToFileURL(otherPath).href)).toBe(false);
});
