const sharp = require('sharp');
const path = require('path');

async function run() {
  const inputFile = path.join(__dirname, 'public/assets/card_1.png');
  const img = sharp(inputFile);
  const metadata = await img.metadata();
  
  const cellW = metadata.width / 5;
  const cellH = metadata.height / 2;
  
  // Margin to crop from each cell (7.5% from each edge)
  const marginW = cellW * 0.075;
  const marginH = cellH * 0.075;
  const cropW = Math.round(cellW - 2 * marginW);
  const cropH = Math.round(cellH - 2 * marginH);
  
  let val = 1;
  for(let row=0; row<2; row++) {
    for(let col=0; col<5; col++) {
      if (val !== 1) { // Skip 1 because card_2.png is already used for it
        const left = Math.round(col * cellW + marginW);
        const top = Math.round(row * cellH + marginH);
        
        const outFile = path.join(__dirname, `public/assets/card_val_${val}.png`);
        await sharp(inputFile)
          .extract({ left, top, width: cropW, height: cropH })
          .toFile(outFile);
        console.log(`Cropped and saved: ${outFile}`);
      }
      val++;
    }
  }
  console.log('All done!');
}

run().catch(console.error);
