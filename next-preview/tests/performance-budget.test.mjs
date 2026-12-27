import test from "node:test";
import assert from "node:assert/strict";
import {readFile,stat} from "node:fs/promises";
import {fileURLToPath} from "node:url";
import sharp from "sharp";
import {measure} from "../scripts/measure-assets.mjs";
const out=new URL("../out/",import.meta.url);
test("build uses responsive local photographs without growing initial JS beyond guardrail",async()=>{
 const metrics=await measure(fileURLToPath(out));
 assert.equal(metrics.scripts.missing.length,0);assert.equal(metrics.styles.missing.length,0);
 assert.equal(metrics.images.defaultLocal.missing.length,0);assert.equal(metrics.images.scenario640.missing.length,0);
 // Interim limits for preview regression only, not a performance pass for rollout.
 assert.ok(metrics.scripts.gzip<200_000);
 assert.ok(metrics.modernScripts.gzip<160_000);
 assert.ok(metrics.images.defaultLocal.raw<850_000);
 assert.ok(metrics.images.scenario640.raw<600_000);
 const manifest=JSON.parse(await readFile(new URL("../lib/generated-responsive-images.json",import.meta.url),"utf8"));
 assert.ok(Object.keys(manifest).length>=7);
 for(const [original,variant] of Object.entries(manifest)){
   const originalSize=(await stat(new URL(original.slice(1),out))).size;
   const primarySize=(await stat(new URL(variant.src.slice(1),out))).size;
   assert.ok(primarySize<originalSize,original);
   const candidates=variant.srcSet.split(", ").map(v=>v.split(" "));
   let previous=0;
   for(const [path,width] of candidates){
     const expected=parseInt(width);assert.ok(expected>previous);previous=expected;
     const image=await sharp(fileURLToPath(new URL(path.slice(1),out))).metadata();
     assert.equal(image.format,"webp");assert.equal(image.width,expected);
   }
 }
});
test("homepage markup has accessible landmarks, labeled controls, lazy photos and unindexed preview metadata",async()=>{
 const html=await readFile(new URL("index.html",out),"utf8");
 assert.match(html,/<html lang="en"/);assert.match(html,/href="#main-content"/);assert.match(html,/<main id="main-content"/);
 assert.match(html,/aria-label="Main navigation"/);assert.match(html,/aria-controls="navLinks" aria-expanded="false"/);
 assert.match(html,/aria-label="Preferred destination"/);assert.match(html,/aria-label="Travel interest"/);
 assert.match(html,/for="homeExperienceSearch"/);assert.match(html,/id="homeExperienceSearch"/);
 for(const tag of html.match(/<img\b[^>]+>/g)||[])assert.match(tag,/\balt="/);
 assert.match(html,/loading="lazy"/);assert.match(html,/preview-640\.webp/);assert.match(html,/noindex, nofollow/);
 const detail=await readFile(new URL("experiences/index.html",out),"utf8");
 assert.match(detail,/<a(?=[^>]*href="\/experiences\/")(?=[^>]*aria-current="page")[^>]*>/);
 assert.doesNotMatch(detail,/<a(?=[^>]*href="\/")(?=[^>]*aria-current="page")[^>]*>/);
});
