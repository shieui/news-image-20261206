// news-image-20261206: copy-only entrypoint.
// The artwork is pre-rendered in entry.png (made in this session);
// this program only copies it to the output directory, unchanged.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const MAX_BYTES = 1048576;
const MAX_SIDE = 1024;

const here = new URL(".", import.meta.url).pathname;
const src = join(here, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const dst = join(outDir, "entry.png");

const buf = readFileSync(src);
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!buf.subarray(0, 8).equals(PNG_MAGIC)) {
  console.error("warning: entry.png does not start with PNG magic bytes");
}
if (buf.length > MAX_BYTES) {
  console.error(`warning: entry.png is ${buf.length} bytes, over the 1 MiB limit`);
}
if (buf.length >= 24 && buf.readUInt32BE(16) > MAX_SIDE) {
  console.error("warning: entry.png is wider than 1024 pixels");
}
if (buf.length >= 24 && buf.readUInt32BE(20) > MAX_SIDE) {
  console.error("warning: entry.png is taller than 1024 pixels");
}

mkdirSync(outDir, { recursive: true });
copyFileSync(src, dst);
