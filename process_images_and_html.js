const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const imagesDir = path.join(__dirname, 'assets', 'images');
const htmlPath = path.join(__dirname, 'hawk_talk_corporate_light_mode.html');

const imagesConfig = {
  'hero-office.jpg': {
    targetQuality: 80,
    loading: 'eager',
    alt: 'A professional, high-end corporate office setting in London with floor-to-ceiling windows overlooking the city skyline. A group of diverse business professionals in smart business attire are engaged in a collaborative meeting around a modern oak table. The lighting is bright and natural, creating an airy, light-mode aesthetic with soft blue and navy accents.',
    classes: 'w-full h-full object-cover'
  },
  'about-pen-document.jpg': {
    targetQuality: 75,
    loading: 'lazy',
    alt: 'Close-up of a high-quality navy blue fountain pen resting on a clean white legal document with the Hawk Talk Solutions logo visible. The desk is clean, minimalist marble.',
    classes: 'w-full h-full object-cover'
  },
  'about-skyscraper.jpg': {
    targetQuality: 75,
    loading: 'lazy',
    alt: 'A minimalist architectural shot of a modern glass skyscraper reflecting a bright blue sky.',
    classes: 'w-full h-full object-cover'
  },
  'services-webdev.jpg': {
    targetQuality: 75,
    loading: 'lazy',
    alt: 'A minimalist UI design interface displayed on a high-resolution laptop screen.',
    classes: 'absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700'
  },
  'why-choose-boardroom.jpg': {
    targetQuality: 80,
    loading: 'lazy',
    alt: 'A sharp, wide-angle photo of a modern corporate boardroom with glass walls.',
    classes: 'w-full h-full object-cover'
  }
};

async function run() {
  console.log('--- Hawk Talk Solutions Image Processor ---');
  
  // 1. Check if files exist
  const missingFiles = [];
  for (const imgName of Object.keys(imagesConfig)) {
    const p = path.join(imagesDir, imgName);
    if (!fs.existsSync(p)) {
      missingFiles.push(imgName);
    }
  }

  if (missingFiles.length > 0) {
    console.error(`\nError: Missing source image files in assets/images/: \n- ${missingFiles.join('\n- ')}`);
    console.log('\nPlease place these files in the assets/images/ folder and re-run this script!');
    process.exit(1);
  }

  // 2. Process images and fetch metadata
  const dimensions = {};
  for (const [imgName, config] of Object.entries(imagesConfig)) {
    const inputPath = path.join(imagesDir, imgName);
    const base = path.basename(imgName, path.extname(imgName));
    const outputPath = path.join(imagesDir, `${base}.webp`);

    console.log(`\nOptimizing ${imgName}...`);
    const pipeline = sharp(inputPath);
    const metadata = await pipeline.metadata();
    
    dimensions[imgName] = {
      width: metadata.width,
      height: metadata.height
    };
    
    console.log(`- Dimensions: ${metadata.width}x${metadata.height}`);
    
    await pipeline
      .webp({ quality: config.targetQuality })
      .toFile(outputPath);
      
    const sizeKB = (fs.statSync(outputPath).size / 1024).toFixed(1);
    console.log(`- Saved WebP to: ${base}.webp (${sizeKB} KB)`);
  }

  // 3. Update HTML file
  console.log('\nUpdating HTML file with <picture> tags and dimensions...');
  let html = fs.readFileSync(htmlPath, 'utf8');

  for (const [imgName, config] of Object.entries(imagesConfig)) {
    const base = path.basename(imgName, path.extname(imgName));
    const dims = dimensions[imgName];
    
    // Find the original <img> pattern for this image
    // Note: class configurations can be slightly different, so let's match by src="assets/images/NAME"
    const regex = new RegExp(`<img[^>]*src="assets/images/${imgName.replace('.', '\\.')}"[^>]*>`, 'gi');
    
    const pictureBlock = `<picture>
  <source srcset="assets/images/${base}.webp" type="image/webp">
  <img class="${config.classes}" width="${dims.width}" height="${dims.height}" alt="${config.alt}" src="assets/images/${imgName}"${config.loading === 'lazy' ? ' loading="lazy"' : ''} />
</picture>`;

    html = html.replace(regex, pictureBlock);
  }

  fs.writeFileSync(htmlPath, html, 'utf8');
  console.log('HTML file successfully updated.');
  
  // Re-run build:css to be safe
  console.log('\nRunning build:css to compile styles...');
  const { execSync } = require('child_process');
  execSync('npm run build:css', { stdio: 'inherit' });
  console.log('Build completed successfully.');
}

run().catch(err => {
  console.error('An error occurred:', err);
});
