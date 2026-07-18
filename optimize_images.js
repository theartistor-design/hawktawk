const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const imagesDir = path.join(__dirname, 'assets', 'images');
const images = [
  'hero-office.jpg',
  'about-pen-document.jpg',
  'about-skyscraper.jpg',
  'services-webdev.jpg',
  'why-choose-boardroom.jpg'
];

async function optimize() {
  console.log('Starting image optimization process...\n');
  for (const img of images) {
    const inputPath = path.join(imagesDir, img);
    if (!fs.existsSync(inputPath)) {
      console.warn(`Warning: File not found: ${img}. Please place it in assets/images/`);
      continue;
    }

    const ext = path.extname(img);
    const base = path.basename(img, ext);
    const outputPath = path.join(imagesDir, `${base}.webp`);

    try {
      const pipeline = sharp(inputPath);
      const metadata = await pipeline.metadata();

      console.log(`Processing: ${img}`);
      console.log(`- Original Dimensions: ${metadata.width}x${metadata.height}`);
      
      // Determine quality based on size to stay under target KB limits
      // Hero and Boardroom are large feature shots; others are smaller.
      const isFeature = img === 'hero-office.jpg' || img === 'why-choose-boardroom.jpg';
      const targetQuality = isFeature ? 80 : 75;

      await pipeline
        .webp({ quality: targetQuality })
        .toFile(outputPath);

      const stats = fs.statSync(outputPath);
      console.log(`- Created: ${base}.webp (${(stats.size / 1024).toFixed(1)} KB)`);
      console.log(`- WebP Dimensions: ${metadata.width}x${metadata.height}\n`);
    } catch (err) {
      console.error(`Error processing ${img}:`, err);
    }
  }
  console.log('Image optimization process completed.');
}

optimize();
