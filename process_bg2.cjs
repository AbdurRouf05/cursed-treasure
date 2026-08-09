const sharp = require('sharp');
const path = require('path');

async function processBg2() {
  const src = 'C:\\Users\\Dimdim\\.gemini\\antigravity-ide\\brain\\b7ebc613-e727-47ad-a284-1d091d5ce9a8\\background_2_main_menu_1786299896437.png';
  const dst = path.join(__dirname, 'public', 'assets', 'background_2.jpeg');

  // Convert to JPEG, landscape 1920x1080 (same ratio as typical game background)
  await sharp(src)
    .resize(1920, 1080, { fit: 'cover', position: 'center' })
    .jpeg({ quality: 92 })
    .toFile(dst);

  console.log('Done! Saved background_2.jpeg to ' + dst);
}

processBg2().catch(console.error);
