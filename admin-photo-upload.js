// Client-side preparation keeps original files on the owner's device and
// uploads a web-sized image through the authenticated ImageKit gateway.
import { IMAGEKIT_UPLOAD_ENDPOINT } from './imagekit-upload-config.js?v=imagekit-live-20261222';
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
    // Re-encode even small photos to avoid carrying camera EXIF/location metadata into public media.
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

export function uploadConfigured() {
  // Only the specifically named Worker on a Cloudflare-owned workers.dev hostname.
  return /^https:\/\/rigan-image-upload\.[a-z0-9-]+\.workers\.dev\/upload$/.test(IMAGEKIT_UPLOAD_ENDPOINT);
}

export function uploadPhotoToImageKit(blob, token, progress) {
  if (!uploadConfigured()) return Promise.reject(Object.assign(new Error(),{code:'media/not-configured'}));
  return new Promise((resolve,reject)=>{
    const xhr = new XMLHttpRequest();
    const fail = code => reject(Object.assign(new Error(),{code}));
    xhr.open('POST',IMAGEKIT_UPLOAD_ENDPOINT);
    xhr.timeout = 120000;
    xhr.setRequestHeader('Authorization','Bearer '+token);
    xhr.setRequestHeader('Content-Type',blob.type);
    xhr.upload.onprogress = event => {
      if (event.lengthComputable && event.total) progress(Math.round(event.loaded/event.total*100));
    };
    xhr.onload = () => {
      let payload;
      try { payload = JSON.parse(xhr.responseText); } catch { return fail('media/bad-response'); }
      if (xhr.status !== 200) return fail('media/'+(typeof payload?.code === 'string' ? payload.code : 'bad-response'));
      try {
        const url = new URL(payload.url);
        if (url.origin !== 'https://ik.imagekit.io' || !url.pathname.startsWith('/hl26wgmok/rigan/website-media/') || url.username || url.password) return fail('media/bad-response');
        resolve(url.href);
      } catch { fail('media/bad-response'); }
    };
    xhr.onerror = () => fail('media/network');
    xhr.ontimeout = () => fail('media/timeout');
    xhr.onabort = () => fail('media/canceled');
    xhr.send(blob);
  });
}

export function uploadErrorMessage(error) {
  const messages = {
    'media/not-configured':'ImageKit is not connected yet. Open ImageKit to upload and paste the image URL.',
    'media/unauthenticated':'Your admin session expired. Sign in again.',
    'media/forbidden':'Only an active Rigan administrator can upload photos.',
    'media/invalid-image':'Choose a valid JPEG, PNG or WebP photo.',
    'media/too-large':'The optimized image exceeds 5 MB. Export a smaller JPEG.',
    'media/gateway-config':'The ImageKit upload service is missing its secure API key. Complete the Worker setup.',
    'media/provider-auth':'ImageKit rejected the server key. Check the Worker secret and key permissions.',
    'media/provider-limit':'ImageKit has reached a storage, upload or rate limit. Check your ImageKit dashboard.',
    'media/provider-error':'ImageKit could not accept the photo. Try another image or check your ImageKit account.',
    'media/network':'Cannot reach the ImageKit upload service. Check the Worker URL and your connection.',
    'media/timeout':'The upload timed out. Check your connection and try again.',
    'media/canceled':'Photo upload was cancelled.',
    'media/bad-response':'The upload service returned an unexpected response. Verify its configuration.'
  };
  if (messages[error?.code]) return messages[error.code];
  if (error instanceof Error && !error.code && /^(Choose|This|Your browser|The photo|The uploaded)/.test(error.message)) return error.message;
  return 'Photo upload failed. Try again, or open ImageKit to upload and paste a hosted HTTPS photo URL.';
}
