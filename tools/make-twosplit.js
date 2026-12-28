/* Turn IMG_8767.PNG (two-photo split editor screenshot) into a before/after example:
   - left photo: muted, cool, flat "Before" grade
   - right photo: warm, vivid "After" grade
   - adds BEFORE / AFTER pills; keeps the app UI, gutter and divider handle intact
   Output: images/source/IMG_8767-before-after.png (then prepare-images.js makes the WebP).
   Run: node tools/make-twosplit.js */
const path = require("path");
const fs = require("fs");
const sharp = require("C:/Users/elain/imgtool/node_modules/sharp");

const root = path.resolve(__dirname, "..");
const src = path.join(root, "images", "source", "IMG_8767.PNG");
const out = path.join(root, "images", "source", "IMG_8767-before-after.png");

// Photo frame bounds in the 1179 x 2556 screenshot
const LEFT = { left: 36, top: 648, width: 544, height: 1107 };
const RIGHT = { left: 598, top: 648, width: 545, height: 1107 };
// Divider handle disc (kept from the original so it sits on top of both photos)
const HANDLE = { left: 540, top: 1154, size: 100 };

const pill = (w, label) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="92">` +
      `<rect x="0" y="0" width="${w}" height="92" rx="46" fill="#ffffff" fill-opacity="0.96"/>` +
      `<text x="${w / 2}" y="63" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" ` +
      `font-weight="700" font-size="52" letter-spacing="4" fill="#1b1216">${label}</text></svg>`
  );

(async () => {
  const base = await sharp(src).removeAlpha().toColourspace("srgb").png().toBuffer();

  const left = await sharp(base)
    .extract(LEFT)
    .modulate({ saturation: 0.42, brightness: 0.92 })
    .recomb([
      [0.84, 0.06, 0.06],
      [0.04, 0.90, 0.06],
      [0.06, 0.10, 1.02]
    ])
    .linear(0.84, 20)
    .png()
    .toBuffer();

  const right = await sharp(base)
    .extract(RIGHT)
    .modulate({ saturation: 1.42, brightness: 1.05 })
    .recomb([
      [1.07, 0.01, 0.0],
      [0.0, 1.03, 0.0],
      [0.0, 0.02, 0.93]
    ])
    .linear(1.08, -6)
    .png()
    .toBuffer();

  const discMask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${HANDLE.size}" height="${HANDLE.size}">` +
      `<circle cx="50" cy="50" r="50" fill="#fff"/></svg>`
  );
  const disc = await sharp(base)
    .extract({ left: HANDLE.left, top: HANDLE.top, width: HANDLE.size, height: HANDLE.size })
    .ensureAlpha()
    .composite([{ input: discMask, blend: "dest-in" }])
    .png()
    .toBuffer();

  const beforePill = await sharp(pill(310, "BEFORE")).png().toBuffer();
  const afterPill = await sharp(pill(270, "AFTER")).png().toBuffer();

  await sharp(base)
    .composite([
      { input: left, left: LEFT.left, top: LEFT.top },
      { input: right, left: RIGHT.left, top: RIGHT.top },
      { input: disc, left: HANDLE.left, top: HANDLE.top },
      { input: beforePill, left: LEFT.left + Math.round((LEFT.width - 310) / 2), top: LEFT.top + 26 },
      { input: afterPill, left: RIGHT.left + Math.round((RIGHT.width - 270) / 2), top: RIGHT.top + 26 }
    ])
    .png()
    .toFile(out);

  console.log("wrote", path.relative(root, out));
})();
