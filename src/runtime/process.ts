import { spawn } from "node:child_process";
import { realpathSync } from "node:fs";
import { Readable } from "node:stream";
import { text as streamText } from "node:stream/consumers";
import { fileURLToPath } from "node:url";

const globalWithBun = globalThis as unknown as { Bun?: unknown };

const isBun = typeof globalWithBun.Bun !== "undefined";

export const IS_BUN = isBun;

const resolveRealPath = (urlOrPath: string): string | null => {
  try {
    const fsPath = urlOrPath.startsWith("file://")
      ? fileURLToPath(urlOrPath)
      : urlOrPath;
    return realpathSync(fsPath);
  } catch {
    return null;
  }
};

export const isMainModule = (metaUrl: string): boolean => {
  const entryArg = process.argv[1];
  if (!entryArg) return false;

  // Resolve symlinks on both sides so npm `.bin/` symlinks and realpathed
  // entry points compare equal to the caller's import.meta.url. Works on both
  // Bun (argv[1] is already the resolved entry) and Node.
  const entryReal = resolveRealPath(entryArg);
  const callerReal = resolveRealPath(metaUrl);
  if (entryReal && callerReal) {
    return entryReal === callerReal;
  }

  // Fallback: best-effort URL/string compare if realpath fails on either side.
  try {
    return metaUrl === new URL(entryArg, "file://").href;
  } catch {
    return false;
  }
};

export const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

export const stdinText = (): Promise<string> => streamText(process.stdin);

/**
 * Command prefix used to run a TS entry file in the current runtime.
 * Bun:   ["bun", "run"]
 * Node:  ["node", "--import", "tsx"]
 */
export const RUNTIME_CMD: [string, ...string[]] = isBun
  ? ["bun", "run"]
  : ["node", "--import", "tsx"];

export interface SpawnOptions {
  stdout?: "pipe" | "inherit" | "ignore";
  stderr?: "pipe" | "inherit" | "ignore";
  stdin?: "pipe";
}

export interface SpawnedProcess {
  stdin: NodeJS.WritableStream | null;
  stdout: ReadableStream<Uint8Array> | null;
  stderr: ReadableStream<Uint8Array> | null;
  exited: Promise<number>;
  kill: (signal?: NodeJS.Signals) => void;
}

export const spawnProcess = (
  command: string,
  args: string[],
  options: SpawnOptions = {},
): SpawnedProcess => {
  const child = spawn(command, args, {
    stdio: [
      options.stdin ?? "ignore",
      options.stdout ?? "pipe",
      options.stderr ?? "pipe",
    ],
  });

  const exited = new Promise<number>((resolve) => {
    child.on("exit", (code) => resolve(code ?? 0));
    child.on("error", () => resolve(1));
  });

  return {
    stdin: child.stdin,
    stdout: child.stdout
      ? (Readable.toWeb(child.stdout) as ReadableStream<Uint8Array>)
      : null,
    stderr: child.stderr
      ? (Readable.toWeb(child.stderr) as ReadableStream<Uint8Array>)
      : null,
    exited,
    kill: (signal) => child.kill(signal),
  };
};
