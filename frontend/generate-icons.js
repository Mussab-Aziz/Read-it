const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const util = require('util');

const execPromise = util.promisify(exec);

const androidSizes = {
  'mipmap-mdpi': 48,
  'mipmap-hdpi': 72,
  'mipmap-xhdpi': 96,
  'mipmap-xxhdpi': 144,
  'mipmap-xxxhdpi': 192
};

const sourceIcon = path.join(__dirname, 'app-icon.png');
const androidResPath = path.join(__dirname, 'android', 'app', 'src', 'main', 'res');

async function generateAndroidIcons() {
  if (!fs.existsSync(sourceIcon)) {
    console.error('❌ Error: app-icon.png not found!');
    return;
  }

  // Check ImageMagick (use 'magick convert' to avoid Windows conflict)
  let magickCommand = 'magick';
  try { 
    await execPromise('magick -version');
    magickCommand = 'magick convert';
  } catch { 
    console.error('❌ ImageMagick not found! Install with: winget install ImageMagick.ImageMagick');
    console.log('⚠️  Then restart your terminal and try again.');
    return;
  }

  console.log('🔄 Generating Android icons...');

  // 1. GENERATE PNG ASSETS (Legacy + Foreground)
  for (const [folder, size] of Object.entries(androidSizes)) {
    const outputDir = path.join(androidResPath, folder);
    if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

    const legacyFile = path.join(outputDir, 'ic_launcher.png');
    const roundFile = path.join(outputDir, 'ic_launcher_round.png');
    const foregroundFile = path.join(outputDir, 'ic_launcher_foreground.png'); // NEW

    try {
      // A. Legacy Icon (Old Android) - Full square with black background
      // Note: We changed 0.66 to 0.9 to fill more space on old phones
      await execPromise(`${magickCommand} "${sourceIcon}" -resize ${size}x${size} -background black -gravity center -extent ${size}x${size} "${legacyFile}"`);
      await execPromise(`${magickCommand} "${sourceIcon}" -resize ${size}x${size} -background black -gravity center -extent ${size}x${size} "${roundFile}"`);

      // B. Foreground Icon (New Android) - Transparent background!
      // This is the logo only. Android will place this ON TOP of the black color.
      // We scale to 66% (safe zone) so it doesn't get cut off by the circle.
      const contentSize = Math.round(size * 0.66);
      await execPromise(`${magickCommand} "${sourceIcon}" -resize ${contentSize}x${contentSize} -background none -gravity center -extent ${size}x${size} "${foregroundFile}"`);
      
      console.log(`✓ Generated assets for ${folder}`);
    } catch (error) {
      console.error(`❌ Error in ${folder}:`, error.message);
    }
  }

  // 2. GENERATE ADAPTIVE XML (The Fix for the White Circle)
  const anyDpiFolder = path.join(androidResPath, 'mipmap-anydpi-v26');
  if (!fs.existsSync(anyDpiFolder)) fs.mkdirSync(anyDpiFolder, { recursive: true });

  const xmlContent = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>`;

  fs.writeFileSync(path.join(anyDpiFolder, 'ic_launcher.xml'), xmlContent);
  fs.writeFileSync(path.join(anyDpiFolder, 'ic_launcher_round.xml'), xmlContent);
  console.log('✓ Generated Adaptive Icon XML (mipmap-anydpi-v26)');

  // 3. GENERATE BACKGROUND COLOR
  const valuesFolder = path.join(androidResPath, 'values');
  if (!fs.existsSync(valuesFolder)) fs.mkdirSync(valuesFolder, { recursive: true });
  
  // We create a specific file for the icon color to avoid overwriting existing colors.xml
  const colorXmlContent = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#000000</color>
</resources>`;

  fs.writeFileSync(path.join(valuesFolder, 'ic_launcher_background.xml'), colorXmlContent);
  console.log('✓ Generated Background Color (values/ic_launcher_background.xml)');

  console.log('\n✅ Success! Rebuild your app with: npx react-native run-android');
}

generateAndroidIcons().catch(console.error);