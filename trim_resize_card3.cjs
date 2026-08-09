const sharp = require('sharp');
const path = require('path');

async function run() {
  const src = 'C:\\Users\\Dimdim\\.gemini\\antigravity-ide\\brain\\b7ebc613-e727-47ad-a284-1d091d5ce9a8\\card_3_tall_raw_1786284936286.png';
  const dst = path.join(__dirname, 'public', 'assets', 'card_val_3.png');

  // Trim black borders, then resize to exactly match card_val_2 dimensions
  const refMeta = await sharp(path.join(__dirname, 'public/assets/card_val_2.png')).metadata();

  await sharp(src)
    .trim({ threshold: 15 })
    .resize(refMeta.width, refMeta.height, { fit: 'cover', position: 'center' })
    .toFile(dst);

  console.log(`Saved to ${dst} at ${refMeta.width}x${refMeta.height}`);
}

run().catch(console.error);
