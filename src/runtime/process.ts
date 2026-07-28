import { spawn } from "node:child_process";
import { Readable } from "node:stream";
import { text as streamText } from "node:stream/consumers";

const globalWithBun = globalThis as unknown as { Bun?: unknown };

const isBun = typeof globalWithBun.Bun !== "undefined";

export const IS_BUN = isBun;

export const isMainModule = (metaUrl: string): boolean => {
  if (isBun) {
    // Bun exposes import.meta.main directly.
    try {
      return Boolean((import.meta as { main?: boolean }).main);
    } catch {
      // fall through to the generic check
    }
  }
  if (!process.argv[1]) return false;
  try {
    return metaUrl === new URL(process.argv[1], "file://").href;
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
