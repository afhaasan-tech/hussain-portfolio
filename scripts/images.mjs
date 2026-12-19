// Image pipeline: AVIF + WebP variants (never upscaled), real video covers, OG card, dimensions manifest.
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const dir = 'public/img';
const meta = {};
const widths = [640, 1280];

const sources = fs.readdirSync(dir).filter(f => /^(d|p)-[a-z0-9]+\.jpg$/.test(f));
for (const f of sources) {
  const name = f.replace('.jpg', '');
  const img = sharp(path.join(dir, f));
  const { width, height } = await img.metadata();
  meta[name] = { w: width, h: height };
  for (const w of widths) {
    const target = Math.min(w, width);
    if (w > width && w !== widths[0] && widths.some(x => x >= width && x < w)) continue;
    const pipe = () => sharp(path.join(dir, f)).resize({ width: target, withoutEnlargement: true });
    await pipe().avif({ quality: 55, effort: 6 }).toFile(path.join(dir, `${name}-${w}.avif`));
    await pipe().webp({ quality: 78 }).toFile(path.join(dir, `${name}-${w}.webp`));
  }
}

// Real covers cut from frames of the actual YouTube videos (the 9:16 picture sits centered in the 16:9 frame).
const yt = process.env.YT_DIR;
if (yt) {
  const vids = { 'v-interview': 'Y2uDfe5nXrA', 'v-poll': 'TuzjgP6kvkQ', 'v-broll': 'BP9YCa3bpfM' };
  for (const [name, id] of Object.entries(vids)) {
    const file = path.join(yt, `${id}-maxresdefault.jpg`);
    await sharp(file).extract({ left: 440, top: 0, width: 400, height: 720 })
      .resize({ width: 720, height: 1280, kernel: 'lanczos3' }).sharpen({ sigma: 0.8 })
      .jpeg({ quality: 88, mozjpeg: true }).toFile(path.join(dir, `${name}.jpg`));
    await sharp(path.join(dir, `${name}.jpg`)).webp({ quality: 80 }).toFile(path.join(dir, `${name}.webp`));
    meta[name] = { w: 720, h: 1280 };
  }
  const ai = path.join(yt, 'epPrxvVuJ-k-maxresdefault.jpg');
  await sharp(ai).jpeg({ quality: 88, mozjpeg: true }).toFile(path.join(dir, 'v-lastvisit.jpg'));
  await sharp(ai).webp({ quality: 80 }).toFile(path.join(dir, 'v-lastvisit.webp'));
  await sharp(ai).avif({ quality: 55 }).toFile(path.join(dir, 'v-lastvisit.avif'));
  meta['v-lastvisit'] = { w: 1280, h: 720 };
}

// Open Graph card 1200x630 from the opera facade photo.
const bg = await sharp(path.join(dir, 'p-opera.jpg')).resize(1200, 630, { fit: 'cover', position: 'attention' }).toBuffer();
const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
<defs><linearGradient id="g" x1="1" x2="0"><stop offset="0" stop-color="#0B1020" stop-opacity=".94"/><stop offset=".6" stop-color="#0B1020" stop-opacity=".7"/><stop offset="1" stop-color="#0B1020" stop-opacity=".1"/></linearGradient></defs>
<rect width="1200" height="630" fill="url(#g)"/>
<text x="1110" y="300" text-anchor="end" font-family="Segoe UI, Tahoma, Arial" font-weight="700" font-size="104" fill="#F2E8D8">الكويت بعدسة حسين</text>
<text x="1110" y="380" text-anchor="end" font-family="Segoe UI, Tahoma, Arial" font-size="38" fill="#FF8A5C">حسين عادل الحسن · معرض أعمال</text>
<text x="1110" y="560" text-anchor="end" font-family="Segoe UI, Tahoma, Arial" font-size="28" fill="#cfd6e6">تصميم · تصوير · فيديو · ذكاء اصطناعي</text>
</svg>`);
await sharp(bg).composite([{ input: svg }]).jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(dir, 'og.jpg'));

fs.mkdirSync('src', { recursive: true });
fs.writeFileSync('src/imagemeta.json', JSON.stringify(meta, null, 1));
console.log('done', Object.keys(meta).length, 'images');
