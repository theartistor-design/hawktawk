const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

// Paths
const projectDir = __dirname;
const assetsDir = path.join(projectDir, 'assets');
const imagesDir = path.join(assetsDir, 'images');

// Ensure directories exist
if (!fs.existsSync(assetsDir)) fs.mkdirSync(assetsDir);
if (!fs.existsSync(imagesDir)) fs.mkdirSync(imagesDir);

const brainDir = 'C:\\Users\\alior\\.gemini\\antigravity\\brain\\a517f12c-f08b-4e5d-86fe-ff38e75ad7a4';

const rawAssets = {
  'hero-office': path.join(brainDir, 'hero_office_1784363809228.png'),
  'about-pen-document': path.join(brainDir, 'about_pen_document_1784363824526.png'),
  'about-skyscraper': path.join(brainDir, 'about_skyscraper_1784363865632.png'),
  'services-webdev': path.join(brainDir, 'services_webdev_1784363890008.png'),
  'why-choose-boardroom': path.join(brainDir, 'why_choose_boardroom_1784363912877.png'),
  'og-image': path.join(brainDir, 'og_image_1784363928504.png'),
  'hawk-logo-icon': path.join(brainDir, 'hawk_logo_icon_1784363943150.png')
};

const imagesConfig = {
  'hero-office': {
    targetWidth: 1200, // hero office display size is large
    quality: 80,
    loading: 'eager',
    alt: 'A professional, high-end corporate office setting in London with floor-to-ceiling windows overlooking the city skyline. A group of diverse business professionals in smart business attire are engaged in a collaborative meeting around a modern oak table. The lighting is bright and natural, creating an airy, light-mode aesthetic with soft blue and navy accents.',
    classes: 'w-full h-full object-cover'
  },
  'about-pen-document': {
    targetWidth: 700,
    quality: 75,
    loading: 'lazy',
    alt: 'Close-up of a high-quality navy blue fountain pen resting on a clean white legal document with the Hawk Talk Solutions logo visible. The desk is clean, minimalist marble.',
    classes: 'w-full h-full object-cover'
  },
  'about-skyscraper': {
    targetWidth: 700,
    quality: 75,
    loading: 'lazy',
    alt: 'A minimalist architectural shot of a modern glass skyscraper reflecting a bright blue sky.',
    classes: 'w-full h-full object-cover'
  },
  'services-webdev': {
    targetWidth: 800,
    quality: 75,
    loading: 'lazy',
    alt: 'A minimalist UI design interface displayed on a high-resolution laptop screen.',
    classes: 'absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700'
  },
  'why-choose-boardroom': {
    targetWidth: 1000,
    quality: 80,
    loading: 'lazy',
    alt: 'A sharp, wide-angle photo of a modern corporate boardroom with glass walls.',
    classes: 'w-full h-full object-cover'
  }
};

async function processAssets() {
  console.log('--- Processing Generated Assets ---');
  
  // 1. Process 5 main images
  const dimensions = {};
  for (const [key, config] of Object.entries(imagesConfig)) {
    const rawPath = rawAssets[key];
    if (!fs.existsSync(rawPath)) {
      console.error(`Error: Source file missing: ${rawPath}`);
      continue;
    }

    const destJpg = path.join(imagesDir, `${key}.jpg`);
    const destWebp = path.join(imagesDir, `${key}.webp`);

    console.log(`\nProcessing ${key}:`);
    const sharpImg = sharp(rawPath);
    const meta = await sharpImg.metadata();
    
    // Resize to fit display resolution (maintain aspect ratio)
    const resizeWidth = Math.min(config.targetWidth, meta.width);
    
    // Convert to JPG (fallback)
    await sharpImg
      .clone()
      .resize({ width: resizeWidth })
      .jpeg({ quality: 85 })
      .toFile(destJpg);
      
    // Convert to WebP (optimized)
    await sharpImg
      .clone()
      .resize({ width: resizeWidth })
      .webp({ quality: config.quality })
      .toFile(destWebp);

    // Save final WebP dimensions
    const processedMeta = await sharp(destWebp).metadata();
    dimensions[key] = {
      width: processedMeta.width,
      height: processedMeta.height
    };

    console.log(`- Original size: ${meta.width}x${meta.height}`);
    console.log(`- WebP size: ${processedMeta.width}x${processedMeta.height} (${(fs.statSync(destWebp).size / 1024).toFixed(1)} KB)`);
    console.log(`- JPG size: ${(fs.statSync(destJpg).size / 1024).toFixed(1)} KB`);
  }

  // 2. Process OG image
  const rawOg = rawAssets['og-image'];
  if (fs.existsSync(rawOg)) {
    const destOg = path.join(assetsDir, 'og-image.png');
    await sharp(rawOg)
      .resize({ width: 1200, height: 630 })
      .png({ palette: true, quality: 80, compressionLevel: 9 })
      .toFile(destOg);
    console.log(`\nProcessed og-image.png (${(fs.statSync(destOg).size / 1024).toFixed(1)} KB)`);
  }

  // 3. Process Favicons
  const rawIcon = rawAssets['hawk-logo-icon'];
  if (fs.existsSync(rawIcon)) {
    const fav32 = path.join(assetsDir, 'favicon-32x32.png');
    const fav16 = path.join(assetsDir, 'favicon-16x16.png');
    const appleTouch = path.join(assetsDir, 'apple-touch-icon.png');

    await sharp(rawIcon).resize({ width: 32, height: 32 }).png().toFile(fav32);
    await sharp(rawIcon).resize({ width: 16, height: 16 }).png().toFile(fav16);
    await sharp(rawIcon).resize({ width: 180, height: 180 }).png().toFile(appleTouch);

    console.log('\nProcessed Favicons:');
    console.log(`- favicon-32x32.png (${(fs.statSync(fav32).size / 1024).toFixed(1)} KB)`);
    console.log(`- favicon-16x16.png (${(fs.statSync(fav16).size / 1024).toFixed(1)} KB)`);
    console.log(`- apple-touch-icon.png (${(fs.statSync(appleTouch).size / 1024).toFixed(1)} KB)`);
  }

  // 4. Update HTML File with picture tags & real dimensions
  console.log('\nUpdating HTML with picture elements and exact dimensions...');
  const htmlPath = path.join(projectDir, 'hawk_talk_corporate_light_mode.html');
  let html = fs.readFileSync(htmlPath, 'utf8');

  // Verify headers favicons paths (must be assets/...)
  // We make sure paths are assets/favicon-32x32.png etc.
  html = html.replace(/href="[^"]*assets\/favicon-32x32\.png"/g, 'href="assets/favicon-32x32.png"');
  html = html.replace(/href="[^"]*assets\/favicon-16x16\.png"/g, 'href="assets/favicon-16x16.png"');
  html = html.replace(/href="[^"]*assets\/apple-touch-icon\.png"/g, 'href="assets/apple-touch-icon.png"');

  // Replace each picture element or img element
  // Since we already wrapped in picture, we match the entire picture block and replace it!
  for (const [key, config] of Object.entries(imagesConfig)) {
    const dims = dimensions[key];
    const pictureRegex = new RegExp(`<picture>\\s*<source srcset="assets/images/${key}\\.webp" type="image/webp">\\s*<img [^>]*src="assets/images/${key}\\.jpg"[^>]*>\\s*</picture>`, 'gi');
    
    // Also support fallback raw <img> if it wasn't successfully wrapped
    const imgRegex = new RegExp(`<img[^>]*src="assets/images/${key}\\.jpg"[^>]*>`, 'gi');

    const newPictureBlock = `<picture>
  <source srcset="assets/images/${key}.webp" type="image/webp">
  <img class="${config.classes}" width="${dims.width}" height="${dims.height}" alt="${config.alt}" src="assets/images/${key}.jpg"${config.loading === 'lazy' ? ' loading="lazy"' : ''} />
</picture>`;

    if (pictureRegex.test(html)) {
      html = html.replace(pictureRegex, newPictureBlock);
    } else {
      html = html.replace(imgRegex, newPictureBlock);
    }
  }

  fs.writeFileSync(htmlPath, html, 'utf8');
  console.log('hawk_talk_corporate_light_mode.html updated successfully.');

  // Rebuild CSS
  console.log('\nRebuilding Tailwind CSS...');
  const { execSync } = require('child_process');
  execSync('npm run build:css', { stdio: 'inherit' });
  console.log('Build complete!');
}

processAssets().catch(err => {
  console.error('Error processing assets:', err);
});
