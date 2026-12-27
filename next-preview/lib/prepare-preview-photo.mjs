import {MAX_UPLOAD,validatePhotoInput,matchesPhotoHeader} from "./admin-preview.mjs";
// Client-only optimization. No upload endpoint, auth SDK, or network request.
export async function preparePreviewPhoto(file){
  const error=validatePhotoInput(file);if(error)throw Error(error);
  const bytes=new Uint8Array(await file.slice(0,12).arrayBuffer());
  if(!matchesPhotoHeader(bytes,file.type))throw Error("The file content does not match the selected image format.");
  if(typeof createImageBitmap!=="function")throw Error("This browser cannot prepare a photo locally. Try a recent browser.");
  const bitmap=await createImageBitmap(file);
  try{
    if(!bitmap.width||!bitmap.height)throw Error("The photo could not be decoded.");
    const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");
    if(!ctx)throw Error("This browser cannot prepare a photo.");
    for(const maxSize of [1920,1600,1280,960,720]){
      const ratio=Math.min(1,maxSize/Math.max(bitmap.width,bitmap.height));
      canvas.width=Math.max(1,Math.round(bitmap.width*ratio));canvas.height=Math.max(1,Math.round(bitmap.height*ratio));
      ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
      for(const q of [.84,.7,.56]){
        const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",q));
        if(blob?.type==="image/jpeg"&&blob.size>0&&blob.size<=MAX_UPLOAD)return {blob,width:canvas.width,height:canvas.height,originalSize:file.size,optimizedSize:blob.size};
      }
    }
    throw Error("The browser could not optimize this photo below 5 MB.");
  }finally{bitmap.close()}
}
