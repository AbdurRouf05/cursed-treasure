const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

async function fixCorners(filename) {
  const cardPath = path.join(__dirname, 'public/assets', filename);
  const tempPath = path.join(__dirname, 'public/assets', '_temp_corner_fix.png');
  
  const meta = await sharp(cardPath).metadata();
  const w = meta.width;
  const h = meta.height;
  
  // Sample average corner pixel colors to match background
  // Use a generous radius to fully cover the white tip
  const r = Math.round(Math.min(w, h) * 0.10); // 10% of smallest dimension

  // Step 1: clip to rounded rect (corners become transparent)
  const maskSvg = `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${w}" height="${h}" rx="${r}" ry="${r}" fill="white"/>
  </svg>`;

  const clipped = await sharp(cardPath)
    .composite([{ input: Buffer.from(maskSvg), blend: 'dest-in' }])
    .png()
    .toBuffer();

  // Step 2: composite clipped image onto fully opaque dark background
  const bgSvg = `<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#08060e"/></svg>`;

  await sharp(Buffer.from(bgSvg))
    .composite([{ input: clipped, top: 0, left: 0 }])
    .png()
    .toFile(tempPath);

  fs.renameSync(tempPath, cardPath);
  console.log(`✓ Fixed corners for ${filename} (radius=${r})`);
}

fixCorners('Chaos_Draw_4.png').catch(console.error);
