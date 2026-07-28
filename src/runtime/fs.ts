import fsPromises from "node:fs/promises";

export const readFileText = (path: string): Promise<string> =>
  fsPromises.readFile(path, "utf8");

export const readFileArrayBuffer = async (
  path: string,
): Promise<ArrayBuffer> => {
  const buffer = await fsPromises.readFile(path);
  return buffer.buffer.slice(
    buffer.byteOffset,
    buffer.byteOffset + buffer.byteLength,
  );
};

export const writeFile = (
  path: string,
  data: string | Buffer | ArrayBuffer | Uint8Array,
): Promise<void> => {
  // Node's fsPromises.writeFile rejects a raw ArrayBuffer (ERR_INVALID_ARG_TYPE);
  // wrap it in a Buffer. Buffers and Uint8Arrays pass through unchanged.
  const payload: string | Buffer | Uint8Array =
    typeof data === "string" ||
    data instanceof Uint8Array ||
    Buffer.isBuffer(data)
      ? data
      : Buffer.from(data);
  return fsPromises.writeFile(path, payload);
};
