// Turns original photos into the small, metadata-free files the site ships.
//
//   npm run photos              process new and changed photos
//   npm run photos -- --force   process every photo again
//   npm run photos -- --prune   also delete processed photos whose original is gone
//
// Put originals in photos/<gallery>/, for example photos/birds/Great Blue Heron.jpg.
// That folder is not committed: originals carry GPS coordinates, and the repository is public.
//
// Each original becomes two WebP files in src/assets/photos/<gallery>/:
//   great-blue-heron.webp         for the scrapbook page
//   great-blue-heron.large.webp   for the larger view
// A post then names it as  photo: "birds/great-blue-heron"  in src/data/galleries.ts.

import { execFile } from "node:child_process";
import { mkdir, mkdtemp, readdir, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = path.join(ROOT, "photos");
const OUTPUT = path.join(ROOT, "src/assets/photos");
const INDEX = path.join(OUTPUT, "index.json");
const GALLERIES = ["selfies", "birds", "misc"];

// `edge` is the longest side in pixels. Photos smaller than that are not enlarged.
const SMALL = { suffix: ".webp", edge: 800, quality: 78 };
const LARGE = { suffix: ".large.webp", edge: 2000, quality: 82 };

const EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".tif",
  ".tiff",
  ".avif",
  ".heic",
  ".heif",
]);
const APPLE_FORMATS = new Set([".heic", ".heif"]);

const relative = (file) => path.relative(ROOT, file);
const kb = (bytes) =>
  bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
    : `${Math.round(bytes / 1024)} KB`;

/** "Great Blue Heron" -> "great-blue-heron", so names are safe in URLs and easy to type. */
function slug(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Every file under a folder, as paths relative to it. Hidden files are skipped. */
async function walk(folder, prefix = "") {
  let entries;
  try {
    entries = await readdir(path.join(folder, prefix), { withFileTypes: true });
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
  const files = [];
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const inner = path.join(prefix, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(folder, inner)));
    else if (entry.isFile()) files.push(inner);
  }
  return files.sort();
}

async function modified(file) {
  try {
    return (await stat(file)).mtimeMs;
  } catch {
    return 0;
  }
}

/** Writes one resized copy. The library drops all metadata and converts colors to sRGB unless told otherwise. */
async function resize(input, output, { edge, quality }) {
  const info = await sharp(input)
    .rotate() // Turn the pixels upright first: the orientation tag is about to be removed.
    .resize({
      width: edge,
      height: edge,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality, effort: 5 })
    .toFile(output);

  const check = await sharp(output).metadata();
  const left = ["exif", "xmp", "iptc", "icc"].filter((kind) => check[kind]);
  if (left.length > 0) {
    await rm(output, { force: true });
    throw new Error(
      `metadata survived in ${relative(output)} (${left.join(", ")}), so the file was deleted`,
    );
  }
  return info;
}

/** iPhone HEIC photos use a codec this library cannot read. macOS can, so it converts them to JPEG first. */
async function viaSips(file, work) {
  const jpeg = path.join(work, "converted.jpg");
  try {
    await promisify(execFile)("sips", [
      "-s",
      "format",
      "jpeg",
      "-s",
      "formatOptions",
      "95",
      file,
      "--out",
      jpeg,
    ]);
  } catch (error) {
    throw new Error(
      `could not convert ${relative(file)} with sips (HEIC photos need macOS): ${error.message}`,
    );
  }
  return jpeg;
}

async function processPhoto(source, key) {
  const small = path.join(OUTPUT, key + SMALL.suffix);
  const large = path.join(OUTPUT, key + LARGE.suffix);
  await mkdir(path.dirname(small), { recursive: true });

  const work = await mkdtemp(path.join(tmpdir(), "photos-"));
  try {
    let input = source;
    let smallInfo;
    try {
      smallInfo = await resize(input, small, SMALL);
    } catch (error) {
      if (!APPLE_FORMATS.has(path.extname(source).toLowerCase())) throw error;
      input = await viaSips(source, work);
      smallInfo = await resize(input, small, SMALL);
    }
    const largeInfo = await resize(input, large, LARGE);
    const original = await stat(source);
    console.log(
      `  ${key}  ${kb(original.size)} -> ${smallInfo.width}x${smallInfo.height} ${kb(smallInfo.size)}` +
        ` + ${largeInfo.width}x${largeInfo.height} ${kb(largeInfo.size)}`,
    );
  } catch (error) {
    // Never leave half of a pair behind.
    await rm(small, { force: true });
    await rm(large, { force: true });
    throw error;
  } finally {
    await rm(work, { recursive: true, force: true });
  }
}

/** The processed photos on disk, as { key: path of the small file }. */
async function processedPhotos() {
  const found = new Map();
  for (const file of await walk(OUTPUT)) {
    if (file.endsWith(LARGE.suffix) || !file.endsWith(SMALL.suffix)) continue;
    found.set(
      file.slice(0, -SMALL.suffix.length).split(path.sep).join("/"),
      path.join(OUTPUT, file),
    );
  }
  return found;
}

/** Records each photo's size, so the page can lay out a print before its image has loaded. */
async function writeIndex() {
  const index = {};
  for (const [key, file] of await processedPhotos()) {
    const { width, height } = await sharp(file).metadata();
    index[key] = { width, height };
  }
  await mkdir(OUTPUT, { recursive: true });
  await writeFile(INDEX, JSON.stringify(index, null, 2) + "\n");
  return Object.keys(index).length;
}

async function main() {
  const args = process.argv.slice(2);
  const unknown = args.filter((arg) => !["--force", "--prune"].includes(arg));
  if (unknown.length > 0) {
    console.error(
      `Unknown option: ${unknown.join(" ")}\nUsage: npm run photos [-- --force] [-- --prune]`,
    );
    return 1;
  }
  const force = args.includes("--force");
  const prune = args.includes("--prune");

  // Work out which original makes which output.
  const sources = new Map();
  const ignored = [];
  let clash = false;
  for (const file of await walk(SOURCE)) {
    const ext = path.extname(file);
    if (!EXTENSIONS.has(ext.toLowerCase())) {
      ignored.push(file);
      continue;
    }
    const key = file.slice(0, -ext.length).split(path.sep).map(slug).join("/");
    if (sources.has(key)) {
      console.error(
        `Two originals would both become "${key}": ${sources.get(key)} and ${file}. Rename one.`,
      );
      clash = true;
    }
    sources.set(key, file);
  }
  if (clash) return 1;

  if (sources.size === 0) {
    for (const gallery of GALLERIES)
      await mkdir(path.join(SOURCE, gallery), { recursive: true });
    console.log(
      `No originals found. Put photos in ${GALLERIES.map((g) => `photos/${g}/`).join(", ")} and run this again.`,
    );
  }

  let done = 0;
  let skipped = 0;
  let failed = 0;
  for (const [key, file] of sources) {
    const source = path.join(SOURCE, file);
    const oldestOutput = Math.min(
      await modified(path.join(OUTPUT, key + SMALL.suffix)),
      await modified(path.join(OUTPUT, key + LARGE.suffix)),
    );
    if (!force && oldestOutput > (await modified(source))) {
      skipped++;
      continue;
    }
    try {
      await processPhoto(source, key);
      done++;
    } catch (error) {
      console.error(`  FAILED ${file}: ${error.message}`);
      failed++;
    }
  }

  // Processed photos with no original on this computer. The originals are not committed, so on
  // another computer this is normal: they are only deleted when asked.
  const orphans = [...(await processedPhotos()).keys()].filter(
    (key) => !sources.has(key),
  );
  if (prune) {
    for (const key of orphans) {
      await rm(path.join(OUTPUT, key + SMALL.suffix), { force: true });
      await rm(path.join(OUTPUT, key + LARGE.suffix), { force: true });
      console.log(`  deleted ${key}`);
    }
  }

  const total = await writeIndex();

  console.log(
    `${done} processed, ${skipped} already up to date, ${failed} failed. ${total} photos in ${relative(OUTPUT)}.`,
  );
  if (ignored.length > 0)
    console.log(
      `Ignored (not a photo format this script knows): ${ignored.join(", ")}`,
    );
  if (!prune && orphans.length > 0) {
    console.log(
      `${orphans.length} processed photos have no original in photos/: ${orphans.join(", ")}\n` +
        `They stay on the site. To delete them, run: npm run photos -- --prune`,
    );
  }
  return failed > 0 ? 1 : 0;
}

process.exitCode = await main();
