import crypto from 'crypto';
import { db } from './database.js';   // NEU: DB hier rein

const MAX_SIZE = 5 * 1024 * 1024;

const IMAGE_TYPES = {
  'image/jpeg': { ext: 'jpg', mime: 'image/jpeg', check: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  'image/png':  { ext: 'png', mime: 'image/png',  check: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
  'image/webp': { ext: 'webp',mime: 'image/webp', check: (b) => b.toString('ascii',0,4) === 'RIFF' && b.toString('ascii',8,12) === 'WEBP' }
};

export function checkImage(file) {
  if (!file || typeof file === 'string' || file.size === 0) return 'Please choose a picture.';
  if (file.size > MAX_SIZE) return 'The picture is too big (max. 5 MB).';
  if (!IMAGE_TYPES[file.type]) return 'Only JPG, PNG or WebP pictures are allowed.';
  return null;
}

// ✅ SPEICHERT IN DB statt Festplatte
export async function saveImage(file) {
  const type = IMAGE_TYPES[file.type];
  const bytes = Buffer.from(await file.arrayBuffer());
  if (!type || !type.check(bytes)) throw new Error('INVALID_IMAGE');

  const id = crypto.randomUUID();
  await db.execute(
    'INSERT INTO media_files (id, data, mime) VALUES (?, ?, ?)',
    [id, bytes, type.mime]
  );
  return `/uploads/${id}.${type.ext}`;   // URL bleibt gleich aufgebaut
}

// ✅ LÖSCHT aus DB statt Festplatte
export async function deleteImage(url) {
  if (!url || !url.startsWith('/uploads/')) return;
  const id = url.replace('/uploads/', '').split('.')[0];
  await db.execute('DELETE FROM media_files WHERE id = ?', [id]);
}