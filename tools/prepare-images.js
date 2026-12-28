/* Build site images from App Store source assets.
   Run: node tools/prepare-images.js
   Requires sharp from C:/Users/elain/imgtool/node_modules/sharp */
const path = require("path");
const fs = require("fs");
const sharp = require("C:/Users/elain/imgtool/node_modules/sharp");

const root = path.resolve(__dirname, "..");
const src = (name) => path.join(root, "images", "source", name);
const out = (name) => path.join(root, "images", name);

async function webp(input, name, width) {
  await sharp(input)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 84, effort: 5 })
    .toFile(out(name));
  console.log("wrote", name);
}

/* Make the white-backed app icon transparent so the mark sits on any background. */
async function transparentMark() {
  const { data, info } = await sharp(src("layout-icon-1024.png"))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const pink = [0xe8, 0x45, 0x62];
  const pixels = Buffer.alloc(data.length);
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const min = Math.min(r, g, b);
    // white -> 0, ink color -> 255 (min channel of #e84562 is 0x45 = 69)
    const a = Math.max(0, Math.min(255, Math.round(((255 - min) / (255 - 69)) * 255)));
    pixels[i] = pink[0];
    pixels[i + 1] = pink[1];
    pixels[i + 2] = pink[2];
    pixels[i + 3] = a;
  }
  await sharp(pixels, { raw: { width: info.width, height: info.height, channels: 4 } })
    .resize(512, 512)
    .png({ compressionLevel: 9 })
    .toFile(out("logo-mark.png"));
  console.log("wrote logo-mark.png");
}

(async () => {
  await webp(src("4.jpg"), "collage-editor.webp", 780);
  await webp(src("2.jpg"), "collage-quad.webp", 780);
  await webp(src("3.jpg"), "collage-text.webp", 780);
  await webp(src("5.jpg"), "collage-preview.webp", 780);
  await webp(src("IMG_8767-before-after.png"), "collage-twosplit.webp", 780);

  // Clean 9:16 story collage cropped out of the full-screen preview shot.
  await sharp(src("5.jpg"))
    .extract({ left: 24, top: 243, width: 1194, height: 2190 })
    .resize({ width: 780 })
    .webp({ quality: 86, effort: 5 })
    .toFile(out("collage-story.webp"));
  console.log("wrote collage-story.webp");

  await sharp(src("layout-icon-1024.png")).resize(180, 180).png().toFile(out("apple-touch-icon.png"));
  await sharp(src("layout-icon-1024.png")).resize(32, 32).png().toFile(out("favicon-32.png"));
  await transparentMark();
})();
