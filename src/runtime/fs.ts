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
): Promise<void> => fsPromises.writeFile(path, data as NodeJS.ArrayBufferView);
