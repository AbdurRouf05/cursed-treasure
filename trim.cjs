const sharp = require('sharp');
const path = require('path');

async function run() {
  const inputFile = path.join(__dirname, 'public/assets/card_2.png');
  const tempFile = path.join(__dirname, 'public/assets/card_2_temp.png');
  
  // Trim removes uniform borders (like white or transparent padding)
  await sharp(inputFile)
    .trim({ threshold: 25 }) // A bit of threshold in case it's not perfectly uniform
    .toFile(tempFile);
    
  console.log('card_2 trimmed to temp file');
}
run().catch(console.error);
