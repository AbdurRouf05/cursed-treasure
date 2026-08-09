const sharp = require('sharp');
const path = require('path');

async function processCardBack() {
  const src = 'C:\\Users\\Dimdim\\.gemini\\antigravity-ide\\brain\\b7ebc613-e727-47ad-a284-1d091d5ce9a8\\card_back_dark_fantasy_1786299299209.png';
  const dst = path.join(__dirname, 'public', 'assets', 'card_back.png');

  const targetW = 348;
  const targetH = 516;
  const r = Math.round(Math.min(targetW, targetH) * 0.10);

  // Trim any white borders
  const trimmedBuffer = await sharp(src)
    .trim({ threshold: 30 })
    .toBuffer();

  const resizedBuffer = await sharp(trimmedBuffer)
    .resize(targetW, targetH, { fit: 'fill' })
    .png()
    .toBuffer();

  // Round corners
  const maskSvg = `<svg width="${targetW}" height="${targetH}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${targetW}" height="${targetH}" rx="${r}" ry="${r}" fill="white"/>
  </svg>`;

  const clippedBuffer = await sharp(resizedBuffer)
    .composite([{ input: Buffer.from(maskSvg), blend: 'dest-in' }])
    .png()
    .toBuffer();

  const bgSvg = `<svg width="${targetW}" height="${targetH}"><rect width="${targetW}" height="${targetH}" fill="#0d0818"/></svg>`;

  await sharp(Buffer.from(bgSvg))
    .composite([{ input: clippedBuffer, top: 0, left: 0 }])
    .png()
    .toFile(dst);

  console.log('Done! Saved card_back.png to ' + dst);
}

processCardBack().catch(console.error);
