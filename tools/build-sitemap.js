/* Regenerate sitemap.xml from the HTML pages at the repo root and in blog/.
   Run: node tools/build-sitemap.js */
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const BASE = "https://layout.mxcode.com";
const today = new Date().toISOString().slice(0, 10);

// Order matters: the home page is listed first.
const pages = [
  { file: "index.html", loc: `${BASE}/`, changefreq: "monthly", priority: "1.0" },
  { file: "how-to-use.html", changefreq: "monthly", priority: "0.8" },
  { file: "blog.html", changefreq: "monthly", priority: "0.7" },
  { file: "blog/before-and-after-collage-instagram-story.html", changefreq: "monthly", priority: "0.7" },
  { file: "blog/no-crop-square-collage-instagram.html", changefreq: "monthly", priority: "0.7" },
  { file: "blog/diagonal-photo-collage-instagram.html", changefreq: "monthly", priority: "0.7" },
  { file: "support.html", changefreq: "monthly", priority: "0.7" },
  { file: "privacy.html", changefreq: "yearly", priority: "0.3" },
  { file: "terms.html", changefreq: "yearly", priority: "0.3" }
];

const htmlFiles = fs
  .readdirSync(root)
  .filter((f) => f.endsWith(".html") && f !== "404.html");

const blogDir = path.join(root, "blog");
const blogFiles = fs.existsSync(blogDir)
  ? fs.readdirSync(blogDir).filter((f) => f.endsWith(".html")).map((f) => `blog/${f}`)
  : [];

const missing = [...htmlFiles, ...blogFiles].filter((f) => !pages.some((p) => p.file === f));
if (missing.length) {
  console.error("Add these pages to tools/build-sitemap.js: " + missing.join(", "));
  process.exit(1);
}

const blocks = pages
  .filter((p) => fs.existsSync(path.join(root, p.file)))
  .map((p) => {
    const loc = p.loc || `${BASE}/${p.file}`;
    return [
      "  <url>",
      `    <loc>${loc}</loc>`,
      `    <lastmod>${today}</lastmod>`,
      `    <changefreq>${p.changefreq}</changefreq>`,
      `    <priority>${p.priority}</priority>`,
      "  </url>"
    ].join("\n");
  });

const xml =
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  blocks.join("\n") +
  "\n</urlset>\n";

fs.writeFileSync(path.join(root, "sitemap.xml"), xml);
console.log(`wrote sitemap.xml (${blocks.length} URLs, lastmod ${today})`);
