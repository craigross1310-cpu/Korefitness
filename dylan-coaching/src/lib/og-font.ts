import { readFile } from "node:fs/promises";
import path from "node:path";

/** Anton, read from the installed font package, for generated images. */
export function loadAnton() {
  return readFile(path.join(process.cwd(), "node_modules/@fontsource/anton/files/anton-latin-400-normal.woff"));
}
