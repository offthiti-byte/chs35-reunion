// สร้างไฟล์การ์ตูนใน public/avatars จาก js/avatars.js
import { readFileSync, writeFileSync } from 'node:fs';
const source = readFileSync(new URL('../js/avatars.js', import.meta.url), 'utf8');
const { AVATARS, avatarFile } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
for (const a of AVATARS) writeFileSync(new URL(`../public/avatars/${a.id}.svg`, import.meta.url), avatarFile(a));
console.log(`${AVATARS.length} files`);
