const sharp = require('sharp');
const path = require('path');

async function run() {
  const src = 'C:\\Users\\Dimdim\\.gemini\\antigravity-ide\\brain\\b7ebc613-e727-47ad-a284-1d091d5ce9a8\\card_3_tall_raw_1786284936286.png';
  const dst = path.join(__dirname, 'public', 'assets', 'card_val_3.png');

  const refMeta = await sharp(path.join(__dirname, 'public/assets/card_val_2.png')).metadata();
  const targetW = refMeta.width;  // 965
  const targetH = refMeta.height; // 1399

  // Trim black borders lightly (very low threshold, just remove pure black padding)
  const trimmed = await sharp(src)
    .trim({ threshold: 5 })
    .toBuffer({ resolveWithObject: true });

  // Resize trimmed image to fit INSIDE target dimensions (no crop, maintain ratio)
  // Then extend/pad with dark bg to reach exact target size
  await sharp(trimmed.data)
    .resize(targetW, targetH, {
      fit: 'contain',
      background: { r: 14, g: 10, b: 6, alpha: 1 } // dark card background color
    })
    .toFile(dst);

  console.log(`Done! Saved to ${dst} at ${targetW}x${targetH} (no cropping)`);
}

run().catch(console.error);
