const sharp = require('sharp');
const path = require('path');

async function run() {
  const src = 'C:\\Users\\Dimdim\\.gemini\\antigravity-ide\\brain\\b7ebc613-e727-47ad-a284-1d091d5ce9a8\\card_3_tall_raw_1786284936286.png';
  const dst = path.join(__dirname, 'public', 'assets', 'card_val_3.png');

  const refMeta = await sharp(path.join(__dirname, 'public/assets/card_val_2.png')).metadata();
  const targetW = refMeta.width;  // 965
  const targetH = refMeta.height; // 1399

  // Trim all dark/black borders aggressively (threshold 40 catches dark-but-not-pure-black too)
  const trimmed = await sharp(src)
    .trim({ threshold: 40 })
    .toBuffer({ resolveWithObject: true });

  const trimMeta = trimmed.info;
  console.log('After trim:', trimMeta.width, 'x', trimMeta.height);

  // Now resize to exact target size using 'fill' (slight stretch is fine if ratio is already close)
  await sharp(trimmed.data)
    .resize(targetW, targetH, { fit: 'fill' })
    .toFile(dst);

  console.log(`Done! Saved to ${dst} at ${targetW}x${targetH}`);
}

run().catch(console.error);
