const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

async function processTimeSkip() {
  const src = 'C:\\Users\\Dimdim\\.gemini\\antigravity-ide\\brain\\b7ebc613-e727-47ad-a284-1d091d5ce9a8\\time_skip_2_raw_1786289411614.png';
  const dst = path.join(__dirname, 'public', 'assets', 'time_skip_2.png');
  const tempPath = path.join(__dirname, 'public', 'assets', '_temp_time_skip_2.png');

  const targetW = 348;
  const targetH = 516;
  const r = Math.round(Math.min(targetW, targetH) * 0.10); // 34px radius for corners

  // 1. Trim and resize
  const resizedBuffer = await sharp(src)
    .trim({ threshold: 20 })
    .resize(targetW, targetH, { fit: 'fill' })
    .png()
    .toBuffer();

  // We skipped step 2 (adding the label).

  // 3. Fix corners (round corners with dark background)
  const maskSvg = `<svg width="${targetW}" height="${targetH}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${targetW}" height="${targetH}" rx="${r}" ry="${r}" fill="white"/>
  </svg>`;

  const clippedBuffer = await sharp(resizedBuffer)
    .composite([{ input: Buffer.from(maskSvg), blend: 'dest-in' }])
    .png()
    .toBuffer();

  const bgSvg = `<svg width="${targetW}" height="${targetH}"><rect width="${targetW}" height="${targetH}" fill="#081012"/></svg>`; // Teal-ish dark background

  await sharp(Buffer.from(bgSvg))
    .composite([{ input: clippedBuffer, top: 0, left: 0 }])
    .png()
    .toFile(tempPath);

  fs.renameSync(tempPath, dst);
  console.log('Done! Saved Time Skip (no text) to ' + dst + ' at ' + targetW + 'x' + targetH);
}

processTimeSkip().catch(console.error);
