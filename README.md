# Konnec — konnecny.com

Public website for **Konnec — Korea ↔ New York Bridge**: real estate and settling in
New York, co-op/condo board packages, and Korean brands finding their way onto a US shelf.

Static site, served by GitHub Pages from the repository root (`main` branch).

| File | What it is |
| --- | --- |
| `index.html` | The single page — eight blocks (Home · About · Press/광고 내역 · Real Estate · Remote Setup · Discover · Journal · Contact), KO/EN toggle |
| `assets/ads/` | Newspaper-ad strips for the Press section (2019–2020 Korea Times ads; each strip is Zoe's own panel plus the listing ads beside it in that row). Source scans and crops are kept outside the repo; each file is a 1500px-wide JPEG |
| `blog.html` | Blog list — four categories (맛집 · 동네 산책 · 쇼핑·리테일 · 실전 팁), filter buttons, card grid (A-design, `assets/site.css` + `assets/blog.css`) |
| `blog/` | Blog posts on the unified A-design. `2026-12-26-soho-kbeauty-retail-report.html` is the post template; `blog/README.md` explains how to add photos and posts |
| `assets/blog.css` | Stylesheet shared by the blog list and post pages (same tokens as `assets/site.css`) |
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

## Press section (광고 내역)

`<section id="press">` sits right after About. Each `<li class="ad-row">` holds one dated strip
(`button.ad-strip` + `span.ad-date`) in a single vertical list, newest check first: no year
groups or counts. 2021 clips are kept in `assets/ads/` but left out of the list. Clicking a strip
opens the lightbox (`#ad-lb`). The lead line above the list
("가게 매매는 한인 커뮤니티에서 5년 넘게 이름을 걸고 해온 일입니다.") is a single `<p id="press-lead">`
element — edit that one line to change it (the English version is the same element's `data-en`).

## Real Estate scope and the Remote Setup section

`<section id="realestate">` lists nine business types (dry cleaners, laundries, bagel shops,
cafés & bakeries, restaurants, liquor & wine stores, nail salons, hair & beauty salons,
K-beauty & spas) plus residential and commercial buildings. The same list is repeated in the
home pillar card and in the About CV, so a change to the line-up goes in all three places.

`<section id="remote">` (Remote Setup, 04) is the four-step block for owners in Korea —
scouting before the flight, build-out and repairs on site, the local professional team, and
remote management after opening. Cards use `.rs-grid` / `.rs-card`; the home band above the
pillars (`.rs-band`) links to it. The section's note keeps legal, tax, immigration and
licensing advice with each licensed professional, and brokerage deals with Promise Realty LLC.
Section numbers (03 Real Estate · 04 Remote Setup · 05 Discover · 06 Journal · 07 Contact) are
repeated in the home index rows and each `.sec-kicker`.

## Editing the site

`index.html` is the source. The copy in Pickle's mini-app (`mini-apps/konnec/index.html`)
is the original draft that this public version was polished from.
