# Layout for Photo Collage — website

Static marketing site for **Layout for Photo Collage** (`id6752599385`), a collage and photo-editing app for iPhone.

- Local folder: `C:\Users\elain\layout-website\`
- Plain HTML + CSS + a small vanilla JS file. No framework, no build step.
- English-only site. The App Store listing supports 11 languages; translations can be added later as language directories.

## Preview

```bash
cd /c/Users/elain/layout-website
python -m http.server 8099
# open http://127.0.0.1:8099/
```

Development helpers:

- `?static` — disable scroll-reveal so a full-page screenshot captures everything.

## Pages

| File | Purpose |
| --- | --- |
| `index.html` | Hero, interactive layout wall (filter by photo count), features, 3-step flow, editor studio, FAQ, CTA |
| `how-to-use.html` | 6-step guide with per-step app screenshots, five tips, troubleshooting |
| `blog.html` | Blog index |
| `blog/before-and-after-collage-instagram-story.html` | Blog post: How to Make a Before-and-After Collage for Instagram Stories (2026-12-28) |
| `blog/no-crop-square-collage-instagram.html` | Blog post: How to Post the Full Photo in a Square Instagram Collage (No Cropping) (2026-12-26) |
| `blog/diagonal-photo-collage-instagram.html` | First blog post: How to Make a Diagonal Photo Collage for Instagram on Your iPhone (2026-12-24) |
| `support.html` | Contact, common issues, subscription & billing help |
| `privacy.html` | Privacy Policy (effective 2026-12-14) |
| `terms.html` | Terms of Use (effective 2026-12-14) |
| `404.html` | Not-found page for GitHub Pages |
| `sitemap.xml`, `robots.txt`, `llms.txt` | SEO / crawler files |
| `images/og-cover.png` | 1200×630 share card |

## Brand & design

- Palette follows the current App Store icon: crimson `#E84562`, with a warm sunset gradient `#E84562 → #FF6B4A → #FFB03A`.
- Backgrounds: warm ivory `#FFFCF9` / peach `#FFF2ED`; dark sections use plum `#24121B`.
- Display type is the system sans at heavy weight with tight tracking; the second hero line uses an italic serif (Palatino / Iowan / Georgia) for the editorial "cut-paper" feel.
- The signature visual is the **layout wall**: 24 hand-built SVG cuts (straight, diagonal, curved, diamond, circle) that filter by photo count and fill with the brand gradient on hover.
- Home page screenshots are real App Store screenshots placed in CSS phone frames. The hero story card is cropped from the 9:16 preview screenshot.

## Images

Source files live in `images/source/` and are gitignored.

```bash
node tools/make-twosplit.js    # IMG_8767.PNG -> before/after graded screenshot in images/source
node tools/prepare-images.js   # screenshots -> WebP, logo mark, favicons, touch icon
node tools/make-qr.js          # App Store QR -> images/qr-appstore.svg
node tools/build-sitemap.js    # regenerate sitemap.xml from root + blog/ HTML pages (skips 404)
```

Note: `images/collage-twosplit.webp` is the before/after version of the user-supplied `IMG_8767.PNG` (muted cool "Before" left half, warm vivid "After" right half, BEFORE/AFTER pills). Run `make-twosplit.js` before `prepare-images.js` if the source screenshot changes. HTML references it with `?v=20261228` to bust the Cloudflare image cache; bump that query if the WebP is re-exported.

Regenerate the OG card with headless Chrome:

```bash
"/c/Program Files/Google/Chrome/Application/chrome.exe" \
  --headless=new --disable-gpu --hide-scrollbars \
  --force-device-scale-factor=1 --window-size=1200,630 \
  --screenshot="C:\Users\elain\layout-website\images\og-cover.png" \
  "file:///C:/Users/elain/layout-website/tools/og-card.html"
```

`tools/prepare-images.js` uses sharp from `C:/Users/elain/imgtool/node_modules/sharp`.
The logo mark is derived from the 1024px App Store icon: white becomes transparent, the crimson mark is kept, so it sits cleanly on ivory and dark backgrounds.

## Deployment

Deployed to GitHub Pages:

- Repository: `https://github.com/elaine202309/layout-website` (public, `main`, root)
- Custom domain: `layout.mxcode.com` (committed in `CNAME`); live at `https://layout.mxcode.com/`
- The old `https://elaine202309.github.io/layout-website/` URL 301-redirects to the custom domain.
- Pages is configured with Deploy from a branch → `main` → `/root`; pushing to `main` republishes automatically.
- All canonical, OG, JSON-LD, sitemap, robots and llms.txt URLs use `https://layout.mxcode.com/`. If the domain changes again, replace that prefix in:
  `index.html`, `how-to-use.html`, `support.html`, `privacy.html`, `terms.html`,
  `sitemap.xml`, `robots.txt`, `llms.txt`, and the JSON-LD blocks.
- Google Search Console verification meta tag is in the home page `<head>`.
- Analytics: Google Tag Manager container `GTM-W2CJPTF4` is embedded in the `<head>` of every page. The container holds the GA4 Google tag for measurement ID `G-JRKMP6PE15`; verified live `google-analytics.com/g/collect?...tid=G-JRKMP6PE15` requests. Do not also hard-code gtag.js for the same ID, or page views will be counted twice. The privacy policy's "This website" section discloses this.
- Cache busting: Cloudflare caches `css/style.css` at the edge for 4 hours (`Cache-Control: max-age=14400`). After changing CSS, bump `?v=YYYYMMDD` on the stylesheet link in every HTML file (root pages + `blog/`) so browsers and the CDN fetch the new file.
- Adding a blog post: create `blog/<slug>.html`, link it from `blog.html`, add it to `PAGES` in `tools/build-sitemap.js`, run the sitemap + link checkers, and update `llms.txt`. Put `Blog` in the header/footer nav of new pages.
- The App Store links use `https://apps.apple.com/us/app/layout-for-photo-collage/id6752599385`.

## Content rules used

- iPhone only. Do not add iPad or Android claims.
- iOS 16.6+ (matches `minimumOsVersion` from the App Store).
- "200 filters" comes from the App Store description; do not invent layout counts, user numbers or ratings.
- Layouts are described as "for 2, 3, 4, 5+" photos without claiming an exact library size.
- Layout is free to download; Layout Pro is an optional subscription. No prices are stated on the site because they vary by storefront.
- Marketing copy avoids promising a specific artistic result.
- Layout is not affiliated with Apple, Instagram or Meta; trademark disclaimer is in every footer.

## Before launch — verify

1. **Privacy claims.** The policy states that photos are processed on-device and are not uploaded, that no account is required, and that photos are not used for advertising. Confirm this matches the build and the App Privacy answers in App Store Connect, and update the policy if any analytics, ads or upload feature is added.
2. **Legal entity / governing law.** Terms use the People's Republic of China. Change if the developer entity is registered elsewhere.
3. **Support email.** `support@mxcode.com` is used across the site; confirm it is monitored.
4. **App Store link & version.** The listing currently shows version 1.2.9. The guide references 1.2.9 — update when the app ships a new version.
5. **Domain.** Live at `https://layout.mxcode.com/` via `CNAME`. If the domain changes, replace all absolute URLs listed above.
6. **Screenshots.** Site images come from the public App Store listing. Replace if the app UI changes; keep the same crops and rerun the image script.
7. **Optional:** add localized copies (the app lists EN, FR, DE, IT, JA, KO, PT, RU, ZH-Hans, ZH-Hant, ES) or an App Store listing file like the AR Draw project.
