const sharp = require('sharp');

const source = process.argv[2] || '../site/assets/icon-512.png';
const foreground = 'app/src/main/res/drawable-nodpi/brand_foreground.png';
const round = 'app/src/main/res/mipmap-xxxhdpi/ic_launcher_round.png';
const launcher = 'app/src/main/res/mipmap-xxxhdpi/ic_launcher.png';
const appLogo = 'app/src/main/res/drawable-nodpi/app_logo.png';
const headerLogo = 'app/src/main/res/drawable-nodpi/header_logo.png';

async function generate() {
  await sharp(source).resize(500, 500, { fit: 'contain', background: '#ffffff' }).png({ compressionLevel: 9 }).toFile(appLogo);
  await sharp(source).extract({ left: 480, top: 330, width: 1100, height: 1100 }).resize(192, 192, { fit: 'contain' }).png({ compressionLevel: 9 }).toFile(headerLogo);
  await sharp(source)
    .resize(448, 448, { fit: 'contain', background: '#ffffff' })
    .extend({ top: 32, bottom: 32, left: 32, right: 32, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9 })
    .toFile(launcher);
  await sharp(source)
    .resize(360, 360, { fit: 'contain' })
    .extend({ top: 36, bottom: 36, left: 36, right: 36, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(foreground);

  const circle = Buffer.from('<svg width="512" height="512"><circle cx="256" cy="256" r="252" fill="white"/></svg>');
  const logo = await sharp(source).resize(392, 392, { fit: 'contain' }).png().toBuffer();
  await sharp({ create: { width: 512, height: 512, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([
      { input: circle, top: 0, left: 0 },
      { input: logo, top: 60, left: 60 }
    ])
    .png()
    .toFile(round);
}

generate().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
