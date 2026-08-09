const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

async function run() {
  const cardPath = path.join(__dirname, 'public/assets/Chaos_Draw_4.png');
  const meta = await sharp(cardPath).metadata();
  const w = meta.width;
  const h = meta.height;
  const r = 22; // corner radius to paint dark

  // Overlay: a solid rounded rectangle mask — white inside keeps image,
  // black outside becomes opaque dark overlay to kill white corners
  // We'll composite a rounded rect mask that paints corners dark
  const cornerOverlaySvg = `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    <!-- Black everywhere -->
    <rect width="${w}" height="${h}" fill="black"/>
    <!-- Transparent (cut out) in the rounded rectangle area — lets card through -->
    <rect width="${w}" height="${h}" rx="${r}" ry="${r}" fill="white" style="mix-blend-mode:normal"/>
  </svg>`;

  // First: apply rounded-rect mask to make corners transparent
  const masked = await sharp(cardPath)
    .composite([{
      input: Buffer.from(cornerOverlaySvg),
      blend: 'dest-in'
    }])
    .png()
    .toBuffer();

  // Then: place the masked image on a dark background so transparent corners become dark
  const darkBg = `<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#0e0a06"/></svg>`;

  await sharp(Buffer.from(darkBg))
    .composite([{
      input: masked,
      top: 0,
      left: 0,
    }])
    .png()
    .toFile(path.join(__dirname, 'public/assets/Chaos_Draw_4_fixed.png'));

  fs.renameSync(
    path.join(__dirname, 'public/assets/Chaos_Draw_4_fixed.png'),
    cardPath
  );

  console.log(`Corners darkened! ${w}x${h}`);
}

run().catch(console.error);
