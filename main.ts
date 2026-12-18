// mf-robot-bread — "One Image: A Friendly Robot Trying to Bake Bread".
//
// The picture is finished artwork shipped in this repository as
// assets/entry.png: a tiny flour-dusted kitchen robot proudly holding
// up a sourdough loaf far bigger than itself, leaning hard to one side.
// This program's only job is to place those exact bytes at
// /output/entry.png, deterministically, on every run.
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "assets", "entry.png");
const target = "/output/entry.png";

if (!existsSync(source)) {
  throw new Error(`missing bundled artwork at ${source}`);
}

// Fail loudly rather than ship a broken entry: the gate wants a whole
// 1024x1024 PNG of at most 1 MiB. PNG stores width and height as
// big-endian uint32s at bytes 16..24, right after the signature and
// the IHDR chunk header.
const head = readFileSync(source).subarray(0, 24);
const isPng = head.subarray(0, 8).equals(
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
);
const width = head.readUInt32BE(16);
const height = head.readUInt32BE(20);
const size = statSync(source).size;
if (!isPng || width !== 1024 || height !== 1024 || size > 1024 * 1024) {
  throw new Error(
    `bundled artwork fails the gate: png=${isPng} ${width}x${height} ${size} bytes`,
  );
}

mkdirSync(dirname(target), { recursive: true });
copyFileSync(source, target);

const bytes = statSync(target).size;
console.log(`entry.png written: ${bytes} bytes`);
