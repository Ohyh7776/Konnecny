# Konnec — konnecny.com

Public website for **Konnec — Korea ↔ New York Bridge**: real estate and settling in
New York, co-op/condo board packages, and Korean brands finding their way onto a US shelf.

Static site, served by GitHub Pages from the repository root (`main` branch).

| File | What it is |
| --- | --- |
| `index.html` | The single page — six sections (Home · About · Real Estate · Discover · Journal · Contact), KO/EN toggle |
| `blog.html` | Blog list — four categories (맛집 · 10대와 갈 곳 · 쇼핑 · 새로 생긴 곳), filter buttons, card grid |
| `blog/` | Blog posts. `2026-12-22-manhattan-first-day.html` is the post template; `README.md` explains how to add photos and posts |
| `blog/blog.css` | Stylesheet shared by the blog pages (same tokens as `index.html`) |
| `images/` | Blog photos, plus `placeholder.svg` shown until a photo is added |
| `sitemap.xml`, `robots.txt` | Search engine basics |
| `konnec-logo.png` | Wordmark |
| `zoe-profile.jpg` | Portrait for the About section |
| `favicon.svg`, `favicon-32.png`, `favicon-192.png`, `apple-touch-icon.png` | Icons |
| `og-image.png` | Link preview card (1200×630) |

## Things to change when the domain is connected

1. In `index.html`, switch `canonical`, `og:url` and `og:image` from
   `https://ohyh7776.github.io/Konnecny/` to `https://konnecny.com/`.
2. In `index.html`, set `CONTACT_EMAIL` (near the bottom script) to the business address
   so the inquiry button opens a mail draft.

## Editing the site

`index.html` is the source. The copy in Pickle's mini-app (`mini-apps/konnec/index.html`)
is the original draft that this public version was polished from.
