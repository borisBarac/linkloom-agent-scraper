import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";
import { readFileText, writeFile } from "./fs";

let dir: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "runtime-fs-"));
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

test("writes a string", async () => {
  const path = join(dir, "string.txt");
  await writeFile(path, "hello");
  expect(readFileSync(path, "utf8")).toBe("hello");
});

test("writes a Buffer", async () => {
  const path = join(dir, "buffer.bin");
  await writeFile(path, Buffer.from([1, 2, 3]));
  expect(Array.from(readFileSync(path))).toEqual([1, 2, 3]);
});

test("writes a Uint8Array", async () => {
  const path = join(dir, "u8.bin");
  await writeFile(path, new Uint8Array([4, 5, 6]));
  expect(Array.from(readFileSync(path))).toEqual([4, 5, 6]);
});

test("writes a raw ArrayBuffer without rejecting (regression: ERR_INVALID_ARG_TYPE)", async () => {
  const path = join(dir, "ab.bin");
  const buffer = new ArrayBuffer(3);
  new Uint8Array(buffer).set([7, 8, 9]);
  await writeFile(path, buffer);
  expect(Array.from(readFileSync(path))).toEqual([7, 8, 9]);
});

test("readFileText reads back what writeFile wrote", async () => {
  const path = join(dir, "roundtrip.txt");
  await writeFile(path, "roundtrip");
  expect(await readFileText(path)).toBe("roundtrip");
});
