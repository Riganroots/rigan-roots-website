import { copyFile, mkdir, readFile, readdir } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const preview = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = resolve(preview, "..");
const stylesheetNames = ["rigan-design.css", "home.css", "rigan-catalog.css"];
const wanted = new Set(["assets/fonts/Cormorant-Garamond-OFL.txt", "assets/fonts/Manrope-OFL.txt"]);
async function copy(from, to) {
  await mkdir(dirname(to), { recursive: true });
  await copyFile(from, to);
}
function collect(text) {
  // Exact repository asset paths referenced by components and the shared CSS.
  for (const match of text.matchAll(/\/assets\/[A-Za-z0-9._/-]+\.(?:woff2|webp|png|jpeg|jpg|svg)\b/g)) {
    wanted.add(match[0].slice(1));
  }
}
for (const name of stylesheetNames) {
  const file = join(source, name);
  collect(await readFile(file, "utf8"));
  await copy(file, join(preview, "public/styles", name));
}
for (const folder of ["app", "components"]) {
  for (const name of await readdir(join(preview, folder))) {
    if (name.endsWith(".jsx")) collect(await readFile(join(preview, folder, name), "utf8"));
  }
}
for (const path of wanted) await copy(join(source, path), join(preview, "public", path));
console.log("Prepared", wanted.size, "local assets for the static preview.");
