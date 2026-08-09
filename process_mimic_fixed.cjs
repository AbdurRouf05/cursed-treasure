const sharp = require('sharp');
const path = require('path');

async function processMimicCardFixed() {
  const src = 'C:\\Users\\Dimdim\\.gemini\\antigravity-ide\\brain\\b7ebc613-e727-47ad-a284-1d091d5ce9a8\\the_mimic_8_raw_1786296885162.png';
  const dst = path.join(__dirname, 'public', 'assets', 'The_Mimic_card_8.png');

  const targetW = 348;
  const targetH = 516;
  const r = Math.round(Math.min(targetW, targetH) * 0.10); // 34px radius for corners

  // Use trim to automatically remove the white background that was generated
  // threshold 200 to aggressive remove white/light colors
  const trimmedBuffer = await sharp(src)
    .trim({ threshold: 50 }) // Will remove the uniform white background
    .toBuffer();
    
  // Since the image might already have rounded corners in the original,
  // Let's just resize it directly after trimming the white area.
  const resizedBuffer = await sharp(trimmedBuffer)
    .resize(targetW, targetH, { fit: 'fill' })
    .png()
    .toBuffer();

  // Fix corners (round corners with dark background)
  const maskSvg = `<svg width="${targetW}" height="${targetH}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${targetW}" height="${targetH}" rx="${r}" ry="${r}" fill="white"/>
  </svg>`;

  const clippedBuffer = await sharp(resizedBuffer)
    .composite([{ input: Buffer.from(maskSvg), blend: 'dest-in' }])
    .png()
    .toBuffer();

  const bgSvg = `<svg width="${targetW}" height="${targetH}"><rect width="${targetW}" height="${targetH}" fill="#040b0a"/></svg>`; 

  await sharp(Buffer.from(bgSvg))
    .composite([{ input: clippedBuffer, top: 0, left: 0 }])
    .png()
    .toFile(dst);

  console.log('Done! Fixed crop and saved The Mimic Card 8 to ' + dst);
}

processMimicCardFixed().catch(console.error);
