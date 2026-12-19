/* Basic local link + asset + duplicate-id checker.
   Run: node tools/check-links.js */
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const htmlFiles = fs.readdirSync(root).filter((f) => f.endsWith(".html"));
const ids = new Map();
const problems = [];

htmlFiles.forEach((file) => {
  const html = fs.readFileSync(path.join(root, file), "utf8");
  const seen = new Set();
  const idRe = /\sid="([^"]+)"/g;
  let m;
  while ((m = idRe.exec(html))) {
    if (seen.has(m[1])) problems.push(`${file}: duplicate id #${m[1]}`);
    seen.add(m[1]);
  }
  ids.set(file, seen);
});

function checkAnchor(file, hash, label) {
  if (!hash) return;
  const target = hash.slice(1);
  if (!target) return;
  let targetFile = file;
  let targetHash = target;
  if (label.includes("#")) {
    targetFile = label.split("#")[0] || file;
    targetHash = label.split("#")[1] || "";
  }
  const set = ids.get(targetFile);
  if (set && targetHash && !set.has(targetHash)) {
    problems.push(`${file}: missing anchor #${targetHash} in ${targetFile}`);
  }
}

htmlFiles.forEach((file) => {
  const html = fs.readFileSync(path.join(root, file), "utf8");
  const attrRe = /\s(?:href|src)="([^"]+)"/g;
  let m;
  while ((m = attrRe.exec(html))) {
    const url = m[1];
    if (/^(https?:|mailto:|tel:|data:|#)/.test(url)) {
      if (url.startsWith("#")) checkAnchor(file, url, url);
      continue;
    }
    const [target, hash] = url.split("#");
    if (!target) continue;
    const cleanTarget = target.split("?")[0];
    const resolved = path.resolve(root, cleanTarget);
    if (!fs.existsSync(resolved)) {
      problems.push(`${file}: missing file ${target}`);
      continue;
    }
    if (hash && cleanTarget.endsWith(".html")) checkAnchor(file, "#" + hash, cleanTarget + "#" + hash);
  }

  // canonical / og:url must be absolute https
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/);
  if (canonical && !/^https:\/\//.test(canonical[1])) {
    problems.push(`${file}: canonical is not absolute`);
  }
});

if (problems.length) {
  console.log("Problems found:\n - " + problems.join("\n - "));
  process.exitCode = 1;
} else {
  console.log(`OK: ${htmlFiles.length} HTML files, all local links, assets, anchors and ids check out.`);
}
