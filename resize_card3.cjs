const sharp = require('sharp');
const path = require('path');

async function run() {
  // Get dimensions of reference cards
  const card1 = await sharp(path.join(__dirname, 'public/assets/card_val_1.png')).metadata();
  const card2 = await sharp(path.join(__dirname, 'public/assets/card_val_2.png')).metadata();
  console.log('card_val_1 size:', card1.width, 'x', card1.height);
  console.log('card_val_2 size:', card2.width, 'x', card2.height);
  
  // Get current card_val_3 dimensions
  const card3 = await sharp(path.join(__dirname, 'public/assets/card_val_3.png')).metadata();
  console.log('card_val_3 current size:', card3.width, 'x', card3.height);
  
  // Resize card_val_3 to match card_val_2 dimensions (using card2 as the target)
  const targetW = card2.width;
  const targetH = card2.height;
  
  await sharp(path.join(__dirname, 'public/assets/card_val_3.png'))
    .resize(targetW, targetH, { fit: 'fill' })
    .toFile(path.join(__dirname, 'public/assets/card_val_3_resized.png'));
    
  console.log(`Resized card_val_3 to ${targetW}x${targetH} -> card_val_3_resized.png`);
}

run().catch(console.error);
