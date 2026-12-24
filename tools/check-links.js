/* Basic local link + asset + duplicate-id checker for root pages and blog/.
   Run: node tools/check-links.js */
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const htmlFiles = fs
  .readdirSync(root)
  .filter((f) => f.endsWith(".html"))
  .concat(
    fs.existsSync(path.join(root, "blog"))
      ? fs.readdirSync(path.join(root, "blog")).filter((f) => f.endsWith(".html")).map((f) => "blog/" + f)
      : []
  );

const relOf = (abs) => path.relative(root, abs).split(path.sep).join("/");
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

htmlFiles.forEach((file) => {
  const fileDir = path.dirname(path.join(root, file));
  const html = fs.readFileSync(path.join(root, file), "utf8");
  const attrRe = /\s(?:href|src)="([^"]+)"/g;
  let m;
  while ((m = attrRe.exec(html))) {
    const url = m[1];
    if (/^(https?:|mailto:|tel:|data:)/.test(url)) continue;

    const hashIndex = url.indexOf("#");
    const hash = hashIndex >= 0 ? url.slice(hashIndex + 1) : "";
    const beforeHash = hashIndex >= 0 ? url.slice(0, hashIndex) : url;
    const target = beforeHash.split("?")[0];

    const resolved = target ? relOf(path.resolve(fileDir, target)) : file;
    if (target && !fs.existsSync(path.resolve(fileDir, target))) {
      problems.push(`${file}: missing file ${target}`);
      continue;
    }
    if (hash && resolved.endsWith(".html")) {
      const set = ids.get(resolved);
      if (set && !set.has(hash)) problems.push(`${file}: missing anchor #${hash} in ${resolved}`);
    }
  }

  // canonical must be absolute https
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
