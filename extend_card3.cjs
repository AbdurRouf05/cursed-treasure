const sharp = require('sharp');
const path = require('path');

async function run() {
  const src = 'C:\\Users\\Dimdim\\.gemini\\antigravity-ide\\brain\\b7ebc613-e727-47ad-a284-1d091d5ce9a8\\card_3_square_raw_1786284769572.png';
  const dst = path.join(__dirname, 'public', 'assets', 'card_val_3.png');

  const meta = await sharp(src).metadata();
  const srcW = meta.width;
  // 9:16 means height = width * 16/9
  const targetW = srcW;
  const targetH = Math.round(srcW * 16 / 9);

  // Extra bottom padding needed
  const padBottom = targetH - srcW; // srcH === srcW (square)

  // Sample the bottom-center pixel color for seamless extension
  await sharp(src)
    .extend({
      top: 0,
      bottom: padBottom,
      left: 0,
      right: 0,
      background: { r: 20, g: 14, b: 8, alpha: 1 } // near-black matching card bg
    })
    .toFile(dst);

  console.log(`Done! ${srcW}x${srcW} -> ${targetW}x${targetH} saved to ${dst}`);
}

run().catch(console.error);
