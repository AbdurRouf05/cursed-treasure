const sharp = require('sharp');
const path = require('path');

async function run() {
  const src = 'C:\\Users\\Dimdim\\.gemini\\antigravity-ide\\brain\\b7ebc613-e727-47ad-a284-1d091d5ce9a8\\chaos_draw_4_1786287937259.png';
  const dst = path.join(__dirname, 'public', 'assets', 'Chaos_Draw_4.png');

  // Target: same size as the_almighty_card_1.png (348x516)
  const targetW = 348;
  const targetH = 516;

  await sharp(src)
    .trim({ threshold: 20 })
    .resize(targetW, targetH, { fit: 'fill' })
    .toFile(dst);

  console.log(`Done! Saved Chaos_Draw_4.png at ${targetW}x${targetH}`);
}

run().catch(console.error);
