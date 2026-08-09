const sharp = require('sharp');
const path = require('path');

async function run() {
  const inputFile = path.join(__dirname, 'public/assets/card_3.png');
  const outputFile = path.join(__dirname, 'public/assets/card_val_2.png');
  
  // Trim removes uniform borders (like black padding)
  await sharp(inputFile)
    .trim({ threshold: 25 }) // threshold to catch near-black compression artifacts
    .toFile(outputFile);
    
  console.log('card_3.png trimmed and saved as card_val_2.png');
}
run().catch(console.error);
