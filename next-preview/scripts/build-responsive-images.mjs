import { mkdir, writeFile, stat } from "node:fs/promises";
import { join, dirname } from "node:path";
import sharp from "sharp";

// Only derive copies of repository-owned photographic JPGs already selected
// by the preview. Preserve their originals; use no external image service.
export async function buildResponsiveImages(source,preview,paths){
  const manifest={};
  for(const rel of [...paths].sort()){
    if(!/^assets\/images\/[A-Za-z0-9._/-]+\.jpe?g$/i.test(rel))continue;
    const original=join(source,rel);
    if((await stat(original)).size<60_000)continue;
    const meta=await sharp(original).metadata();
    const width=meta.autoOrient?.width||meta.width;
    if(!width)throw Error("Missing image width: "+rel);
    const stem=rel.replace(/\.jpe?g$/i,"");
    const candidates=[...new Set([320,480,640,800,1200,Math.min(width,1600)].filter(w=>w<=width))].sort((a,b)=>a-b);
    const variants=[];
    for(const target of candidates){
      const path="/"+stem+"-preview-"+target+".webp";
      const file=join(preview,"public",path.slice(1));
      await mkdir(dirname(file),{recursive:true});
      const info=await sharp(original).autoOrient().resize({width:target,withoutEnlargement:true}).webp({quality:78,effort:4}).toFile(file);
      variants.push({src:path,width:info.width,height:info.height,bytes:info.size});
    }
    const primary=variants.find(v=>v.width>=800)||variants.at(-1);
    manifest["/"+rel]={src:primary.src,srcSet:variants.map(v=>v.src+" "+v.width+"w").join(", ")};
  }
  await writeFile(join(preview,"lib/generated-responsive-images.json"),JSON.stringify(manifest));
  console.log("Prepared responsive WebP variants for",Object.keys(manifest).length,"existing photos.");
}
