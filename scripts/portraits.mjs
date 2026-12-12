import sharp from "sharp";
import { copyFile, mkdir } from "node:fs/promises";
import { join } from "node:path";

const folder = process.argv[2];
if (!folder) throw Error('Supply the folder with the original JPEG pair and CV.');
await mkdir('public/images', { recursive: true });
for (const name of ['Boldi1bw', 'Boldi1']) {
  const image = sharp(join(folder, name + '.jpg'));
  for (const width of [480, 680, 900, 1080, 1365]) {
    const suffix = width === 1365 ? '' : '-' + width;
    await image.clone().resize(width).webp({quality: 88})
      .toFile('public/images/' + name + suffix + '.webp');
  }
}
await copyFile(join(folder, 'Boldizsar-Nagy-CV.pdf'), 'public/Boldizsar-Nagy-CV.pdf');
