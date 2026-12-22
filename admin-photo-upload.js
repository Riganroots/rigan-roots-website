// Client-side preparation keeps original files on the owner's device and
// uploads a web-sized image satisfying the existing Storage security rules.
const MAX_INPUT = 50 * 1024 * 1024;
const MAX_UPLOAD = 5 * 1024 * 1024;
const types = {'image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
const toBlob = (canvas,type,quality) => new Promise(resolve=>canvas.toBlob(resolve,type,quality));

export async function preparePhoto(file) {
  if (!file || !types[file.type] || !file.size) throw new Error('Choose a JPEG, PNG or WebP photo. Convert RAW or HEIC files to JPEG first.');
  if (file.size > MAX_INPUT) throw new Error('This photo exceeds 50 MB. Export it as a smaller JPEG first.');
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    await new Promise((resolve,reject)=>{
      image.onload = resolve;
      image.onerror = ()=>reject(new Error('This file could not be opened as an image. Try exporting it as JPEG.'));
      image.src = url;
    });
    let width = image.naturalWidth, height = image.naturalHeight;
    if (!width || !height) throw new Error('This image has no usable dimensions.');
    if (width * height > 100000000) throw new Error('This photo is too large to resize safely. Export a smaller JPEG first.');
    if (file.size <= MAX_UPLOAD && Math.max(width,height) <= 2400) return {blob:file,extension:types[file.type]};
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Your browser cannot resize this photo. Try a smaller JPEG instead.');
    let scale = Math.min(1,2400/Math.max(width,height));
    for (let attempt = 0; attempt < 5; attempt++,scale *= 0.75) {
      canvas.width = Math.max(1,Math.round(width*scale));
      canvas.height = Math.max(1,Math.round(height*scale));
      context.drawImage(image,0,0,canvas.width,canvas.height);
      // WebP preserves transparency; older browsers may return PNG.
      const blob = await toBlob(canvas,'image/webp',0.86);
      if (blob && types[blob.type] && blob.size > 0 && blob.size <= MAX_UPLOAD) {
        return {blob,extension:types[blob.type]};
      }
    }
    throw new Error('The photo could not be reduced below 5 MB. Export a smaller JPEG.');
  } finally { URL.revokeObjectURL(url); }
}

export function uploadErrorMessage(error) {
  const code = error?.code;
  const messages = {
    'storage/bucket-not-found':'Firebase Storage bucket was not found. Enable the correct bucket in Firebase Console.',
    'storage/no-default-bucket':'No Firebase Storage bucket is configured.',
    'storage/project-not-found':'Firebase Storage project was not found.',
    'storage/quota-exceeded':'Firebase Storage quota or billing limit reached. Check the project billing plan and quota.',
    'storage/unauthorized':'Storage denied the upload. Verify the active admin account, deployed Storage rules and Firestore rule permissions.',
    'storage/unauthenticated':'Your login has expired. Sign in again.',
    'storage/retry-limit-exceeded':'Photo upload timed out. Check your internet connection and Firebase Storage setup, then retry.',
    'storage/canceled':'Photo upload was cancelled.'
  };
  if (messages[code]) return messages[code];
  if (typeof code === 'string' && /^storage\/[a-z-]+$/.test(code)) return 'Photo upload failed (' + code + '). Check Firebase Storage setup or try another photo.';
  if (error instanceof Error && !code && /^(Choose|This|Your browser|The photo|The uploaded)/.test(error.message)) return error.message;
  return 'Photo upload failed. Check your connection and Firebase Storage setup. You can still paste an existing HTTPS photo URL.';
}
