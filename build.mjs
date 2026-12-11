import { cp, mkdir, readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(root, 'dist');

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });

const entries = await readdir(root, { withFileTypes: true });
const filesToCopy = entries
  .filter(
    (entry) =>
      entry.isFile() &&
      entry.name !== 'build.mjs' &&
      /\.(html|css|js|jpg|jpeg|png|gif|svg|webp|ico)$/i.test(entry.name),
  )
  .map((entry) => entry.name);

for (const file of filesToCopy) {
  await cp(path.join(root, file), path.join(dist, file));
}

console.log(
  `Built ${filesToCopy.length} site files into ${path.relative(root, dist)}/`,
);