const sharp = require('sharp');
const path = require('path');

const cards = [
  {
    input: 'public/assets/the_almighty_card.png',
    output: 'public/assets/card_val_1.png',
    label: 'THE ALMIGHTY',
  },
  {
    input: 'public/assets/time_skip.png',
    output: 'public/assets/card_val_2.png',
    label: 'TIME SKIP',
  },
  {
    input: 'public/assets/soul_swap.png',
    output: 'public/assets/card_val_3.png',
    label: 'SOUL SWAP',
  },
];

async function addLabel(cardDef) {
  const inputPath = path.join(__dirname, cardDef.input);
  const outputPath = path.join(__dirname, cardDef.output);

  const meta = await sharp(inputPath).metadata();
  const w = meta.width;
  const h = meta.height;

  // Font size relative to card width
  const fontSize = Math.round(w * 0.072);
  // Position: near bottom of card, above bottom border ornament (~88% down)
  const textY = Math.round(h * 0.88);

  // SVG overlay with golden fantasy text, centered
  const svgText = `
    <svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      <!-- Shadow text -->
      <text
        x="${w / 2 + 2}"
        y="${textY + 2}"
        font-family="Georgia, 'Times New Roman', serif"
        font-size="${fontSize}"
        font-weight="bold"
        text-anchor="middle"
        fill="rgba(0,0,0,0.8)"
        letter-spacing="4"
      >${cardDef.label}</text>
      <!-- Main golden text -->
      <text
        x="${w / 2}"
        y="${textY}"
        font-family="Georgia, 'Times New Roman', serif"
        font-size="${fontSize}"
        font-weight="bold"
        text-anchor="middle"
        fill="#c9a84c"
        filter="url(#glow)"
        letter-spacing="4"
      >${cardDef.label}</text>
    </svg>
  `;

  await sharp(inputPath)
    .composite([
      {
        input: Buffer.from(svgText),
        top: 0,
        left: 0,
      },
    ])
    .toFile(outputPath);

  console.log(`✓ ${cardDef.label} → ${cardDef.output}`);
}

async function run() {
  for (const card of cards) {
    await addLabel(card);
  }
  console.log('\nAll cards labeled!');
}

run().catch(console.error);
