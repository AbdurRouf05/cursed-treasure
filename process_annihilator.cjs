const sharp = require('sharp');
const path = require('path');

async function processAnnihilatorCard() {
  const src = 'C:\\Users\\Dimdim\\.gemini\\antigravity-ide\\brain\\b7ebc613-e727-47ad-a284-1d091d5ce9a8\\the_annihilator_9_raw_1786297826948.png';
  const dst = path.join(__dirname, 'public', 'assets', 'The_Annihilator_card_9.png');

  const targetW = 348;
  const targetH = 516;
  const r = Math.round(Math.min(targetW, targetH) * 0.10); // 34px radius for corners

  // Trim to remove any generated white background
  const trimmedBuffer = await sharp(src)
    .trim({ threshold: 50 })
    .toBuffer();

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

  const bgSvg = `<svg width="${targetW}" height="${targetH}"><rect width="${targetW}" height="${targetH}" fill="#100305"/></svg>`; // Dark crimson/obsidian background

  await sharp(Buffer.from(bgSvg))
    .composite([{ input: clippedBuffer, top: 0, left: 0 }])
    .png()
    .toFile(dst);

  console.log('Done! Trimmed, cropped, and saved The Annihilator Card 9 to ' + dst);
}

processAnnihilatorCard().catch(console.error);
