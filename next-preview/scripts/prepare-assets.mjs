import { copyFile, mkdir, readFile, readdir } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const preview = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = resolve(preview, "..");
const stylesheetNames = ["rigan-design.css", "home.css", "i18n.css", "rigan-catalog.css"];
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
for (const folder of ["app", "components", "lib"]) {
  for (const name of await readdir(join(preview, folder))) {
    if (name.endsWith(".jsx") || name.endsWith(".mjs")) collect(await readFile(join(preview, folder, name), "utf8"));
  }
}
for (const path of wanted) await copy(join(source, path), join(preview, "public", path));
console.log("Prepared", wanted.size, "local assets for the static preview.");
const {buildResponsiveImages}=await import("./build-responsive-images.mjs");
await buildResponsiveImages(source,preview,wanted);

// Keep the summary derived from the canonical built-in catalog; do not send
// the full itineraries to the homepage. Download only for an alternate featured ID.
const {runInNewContext}=await import("node:vm");
const catalogWindow={};
runInNewContext(await readFile(join(source,"experience-data-v2.js"),"utf8"),{window:catalogWindow},{timeout:1000});
const summary=Object.create(null);
for(const group of Object.values(catalogWindow.experienceDataV2||{}))for(const entry of group.items||[]){
  if(typeof entry.id!=="string"||!/^[a-z0-9-]{1,120}$/.test(entry.id))continue;
  summary[entry.id]=Object.fromEntries(["name","subtitle","overview","duration","location","style","bestFor","image","imageAlt"].filter(k=>entry[k]!=null).map(k=>[k,entry[k]]));
}
const {writeFile}=await import("node:fs/promises");
const result=join(preview,"public/preview-data/experience-summary.json");
await mkdir(dirname(result),{recursive:true});
await writeFile(result,JSON.stringify(summary));
await copy(join(source,"assets/images/hero-boudhanath.webp"),join(preview,"public/assets/images/hero-boudhanath.webp"));

await import("./build-preview-locales.mjs");

await import("./build-catalog.mjs");

await import("./build-journal.mjs");

await import("./build-admin-preview.mjs");
