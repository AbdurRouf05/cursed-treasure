const sharp = require('sharp');
const path = require('path');

async function processGravityCard() {
  const src = 'C:\\Users\\Dimdim\\.gemini\\antigravity-ide\\brain\\b7ebc613-e727-47ad-a284-1d091d5ce9a8\\curse_of_gravity_6_raw_1786295302080.png';
  const dst = path.join(__dirname, 'public', 'assets', 'urse_of_Gravity_card_6.png');

  const targetW = 348;
  const targetH = 516;
  const r = Math.round(Math.min(targetW, targetH) * 0.10); // 34px radius for corners

  // Extract a specific region to remove the outer dark padding
  // 1024x1024 image
  const cropLeft = 28;
  const cropTop = 28;
  const cropRight = 28;
  const cropBottom = 28;

  const croppedBuffer = await sharp(src)
    .extract({
      left: cropLeft,
      top: cropTop,
      width: 1024 - cropLeft - cropRight,
      height: 1024 - cropTop - cropBottom
    })
    .resize(targetW, targetH, { fit: 'fill' })
    .png()
    .toBuffer();

  // Fix corners (round corners with dark background)
  const maskSvg = `<svg width="${targetW}" height="${targetH}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${targetW}" height="${targetH}" rx="${r}" ry="${r}" fill="white"/>
  </svg>`;

  const clippedBuffer = await sharp(croppedBuffer)
    .composite([{ input: Buffer.from(maskSvg), blend: 'dest-in' }])
    .png()
    .toBuffer();

  const bgSvg = `<svg width="${targetW}" height="${targetH}"><rect width="${targetW}" height="${targetH}" fill="#080410"/></svg>`; // Cosmic dark purple

  await sharp(Buffer.from(bgSvg))
    .composite([{ input: clippedBuffer, top: 0, left: 0 }])
    .png()
    .toFile(dst);

  console.log('Done! Cropped and saved Curse of Gravity to ' + dst);
}

processGravityCard().catch(console.error);
