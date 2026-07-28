import http from "node:http";
import { Readable } from "node:stream";

export type ServeHandler = (request: Request) => Promise<Response>;

export interface ServeOptions {
  hostname: string;
  port: number;
  fetch: ServeHandler;
}

export interface ServerHandle {
  port: number;
  hostname: string;
  stop: () => Promise<void>;
}

/**
 * Runtime-agnostic HTTP server backed by `node:http` (works in both Bun and
 * Node). The handler receives a web-standard `Request` and returns a
 * web-standard `Response`, matching the shape of `Bun.serve`.
 */
export const serveHttp = (options: ServeOptions): ServerHandle => {
  const requestListener = async (
    req: http.IncomingMessage,
    res: http.ServerResponse,
  ) => {
    try {
      const host = req.headers.host ?? `${options.hostname}:${options.port}`;
      const url = new URL(req.url ?? "/", `http://${host}`);
      const method = req.method ?? "GET";

      const headers = new Headers();
      for (const key of Object.keys(req.headers)) {
        const value = req.headers[key];
        if (Array.isArray(value)) {
          for (const v of value) headers.append(key, v);
        } else if (value != null) {
          headers.set(key, value);
        }
      }

      const hasBody = method !== "GET" && method !== "HEAD";
      const requestInit: RequestInit & { duplex?: "half" } = {
        method,
        headers,
      };
      if (hasBody && req) {
        requestInit.body = Readable.toWeb(req) as unknown as BodyInit;
        requestInit.duplex = "half";
      }

      const request = new Request(url, requestInit);
      const response = await options.fetch(request);

      res.statusCode = response.status;
      response.headers.forEach((value, key) => {
        res.setHeader(key, value);
      });

      if (response.body) {
        const nodeStream = Readable.fromWeb(
          response.body as unknown as Parameters<typeof Readable.fromWeb>[0],
        );
        nodeStream.on("error", () => {
          if (!res.writableEnded) res.end();
        });
        nodeStream.pipe(res);
      } else {
        res.end();
      }
    } catch (error) {
      console.error("[serveHttp] request failed:", error);
      if (!res.headersSent) res.statusCode = 500;
      if (!res.writableEnded) res.end();
    }
  };

  const server = http.createServer(requestListener);
  server.listen(options.port, options.hostname);

  return {
    get port() {
      const address = server.address();
      return typeof address === "object" && address
        ? address.port
        : options.port;
    },
    get hostname() {
      return options.hostname;
    },
    stop: () =>
      new Promise<void>((resolve) => {
        server.close(() => resolve());
      }),
  };
};
