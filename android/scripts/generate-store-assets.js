import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const androidRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const assetsRoot = path.join(androidRoot, 'store-assets');
const phoneRoot = path.join(assetsRoot, 'phone');
fs.mkdirSync(phoneRoot, { recursive: true });

const screenshots = [
  ['raw-home.png', '01-home.png'],
  ['raw-search.png', '02-job-search.png'],
  ['raw-detail.png', '03-job-details.png'],
  ['raw-affairs.png', '04-current-affairs.png'],
  ['raw-mock.png', '05-mock-tests.png'],
  ['raw-test.png', '06-practice-question.png'],
  ['raw-resume.png', '07-resume-builder.png'],
  ['raw-railway.png', '08-railway-enquiry.png'],
];

async function build() {
  for (const [source, destination] of screenshots) {
    await sharp(path.join(assetsRoot, source))
      .extract({ left: 0, top: 27, width: 1080, height: 2160 })
      .png({ compressionLevel: 9 })
      .toFile(path.join(phoneRoot, destination));
  }

  await sharp(path.join(androidRoot, 'app', 'src', 'main', 'res', 'mipmap-xxxhdpi', 'ic_launcher.png'))
    .resize(512, 512)
    .png({ compressionLevel: 9 })
    .toFile(path.join(assetsRoot, 'icon-512.png'));

  const featureBackground = Buffer.from(`
    <svg width="1024" height="500" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stop-color="#f7f9ff"/>
          <stop offset="0.52" stop-color="#eef8f4"/>
          <stop offset="1" stop-color="#fff5df"/>
        </linearGradient>
      </defs>
      <rect width="1024" height="500" rx="32" fill="url(#bg)"/>
      <circle cx="900" cy="64" r="170" fill="#f4b73b" opacity="0.13"/>
      <circle cx="105" cy="475" r="210" fill="#4939d5" opacity="0.10"/>
      <text x="375" y="215" font-family="Arial, sans-serif" font-size="76" font-weight="700" fill="#14213d">Rojgar<tspan fill="#168f79">Nest</tspan></text>
      <text x="378" y="285" font-family="Arial, sans-serif" font-size="31" font-weight="600" fill="#36425f">Government &amp; Private Jobs</text>
      <text x="378" y="338" font-family="Arial, sans-serif" font-size="25" fill="#59657d">Admit Cards • Results • Mock Tests • Resume Builder</text>
      <text x="378" y="391" font-family="Arial, sans-serif" font-size="20" fill="#69758c">Independent information app • No login required</text>
    </svg>`);
  const logo = await sharp(path.join(androidRoot, 'app', 'src', 'main', 'res', 'drawable-nodpi', 'app_logo.png'))
    .resize(275, 275, { fit: 'contain' })
    .png()
    .toBuffer();
  await sharp(featureBackground)
    .composite([{ input: logo, left: 62, top: 112 }])
    .png({ compressionLevel: 9 })
    .toFile(path.join(assetsRoot, 'feature-graphic-1024x500.png'));
}

build().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
