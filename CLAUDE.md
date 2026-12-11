# gemis-site

Two sites in one repository, served by GitHub Pages from `main` at
`https://sphamandla-designer.github.io/gemis-site/`:

- the **corporate site** — `index.html` and the other pages at the repository root
- **GEMIS Studio** — `/studio/`

## Shipping

**Every piece of work ends merged.** Do not stop at a pushed branch and wait to be
asked: commit, open the pull request, and merge it. Then confirm the Pages deploy
succeeded for the merge commit before reporting back.

```sh
gh run list --repo Sphamandla-designer/gemis-site --limit 1 \
  --json headSha,status,conclusion
```

A merged pull request cannot carry new work. If the branch's last PR is already
merged, restart the branch from the latest `main` under the same name; if it still
holds unmerged commits, rebase them onto `main` rather than discarding them.

`main` moves between sessions, sometimes mid-task. Fetch and rebase before opening
a PR, and re-run the checks on the rebased base — not just before the rebase.

## Generated files — never edit these directly

| Generated | Source | Rebuild with |
|---|---|---|
| `studio/index.html`, `studio/work.html`, `studio/about.html`, `studio/services.html`, `studio/contact.html`, `studio/privacy.html`, `studio/terms.html`, `studio/404.html`, `studio/insights.html`, `studio/insight-<slug>.html` ×3, `studio/work-<slug>.html` ×8, `studio/assets/dc-template.js` | the same names in `studio/src/` (`insights.json` + `article.html` for the articles), and `studio/src/case.html` + `studio/src/cases.json` (rendered by `tools/build-studio-case.mjs`) | `node tools/build-studio.mjs` |
| the whole `<main>` of `index.html` (between the `<!--#home:start-->` / `<!--#home:end-->` sentinels) | `scripts/build-home.py` (the nine sections of the owner's reference design, see **The home page**) from `stories.py`, `cases.py`, `services.py` | `python3 scripts/build-home.py` |
| `solutions/`, `solutions/<service>/` ×9 | `scripts/solutions.py` (all page copy, evidence, FAQs, section order; every claim sourced in `docs/SOLUTIONS-EVIDENCE.md`) rendered by `scripts/build-solutions.py` | `python3 scripts/build-services.py` (calls it) |
| `products/`, `insights/`, `insights/<article>/` ×3 | `scripts/services.py` | `python3 scripts/build-services.py` |
| `products/managem/`, `our-story/` | `scripts/stories.py`, old pages in git history | `python3 scripts/build-other.py` |
| `work/`, `work/<story>/` ×6 | `scripts/stories.py`, `scripts/cases.py` (record + `DETAIL`: basis, flow, walkthrough, decisions, validation) | `python3 scripts/build-pages.py` |
| the header nav, the footer columns and the `<!--#head:start-->` block (icons, HTTPS upgrade, consent loader) on every page | `scripts/apply-chrome.py` (+ `services.py` for the two drop-downs) | `python3 scripts/apply-chrome.py` (`--check` in CI) |
| every corporate page's `<!--#seo:head-->` block (title, description, robots, canonical, Open Graph, Twitter/X), its **H1 text**, its `<!--#seo:ld-->` JSON-LD graph, and `sitemap.xml` | `scripts/seo.py` — the one place a title, description, keyword, H1, share image or breadcrumb is set | `python3 scripts/apply-seo.py` (`--check` verifies) |
| `assets/img/og/gemis-share.jpg`, `assets/img/apple-touch-icon.png`, `assets/img/favicon-32.png` | `tools/og-card.html` (the share card) and `assets/img/favicon.svg` | `node tools/render-og.mjs` |
| `gemis-site-standalone.html` | every chrome page at any depth, `site.css`, the scripts, the font, images (the walkthrough stills included) and the MP4 videos | `python3 tools/build-site-standalone.py` — one 34 MB file; pages run in frames, videos reach them as blob URLs |
| `gemis-studio-standalone.html` | the studio pages (the seven plus one per case study, found by name), their runtime (`react.js`, `react-dom.js`, `dc-runtime.js`, `dc-template.js`, `dc-boot.js`), the twelve font files, every image and the mark | `python3 tools/build-studio-standalone.py` — one 39 MB file that needs no network (it carries the five case-study films and the two adverts as MP4); pages run in frames, fonts as data URIs, **images as blob URLs** (the Design Canvas runtime splits inline style strings on `;`, so a `data:` image URI in a hero layer would be cut at `data:image/jpeg`); links to the corporate site open the live addresses |
| `studio/assets/cases/<slug>.jpg` ×5 | `studio/src/thumbs.html` (the `assets/img/ui/` cuts in a laptop and a phone) | `node tools/studio-thumbs.mjs` |
| `studio/assets/cases/managem.jpg`, `wastemart.jpg`, `gemis-website.jpg` and every image in `studio/assets/cases/managem/` (13), `wastemart/` (12) and `gemis-website/` (13) | the two clickable prototypes at the root — `ManaGem.html` (the 2026 ManaGEM redesign) and `wastemart-driver.html` (the driver app) — and the corporate site itself, captured by `tools/studio-case-shots.mjs` (which first makes the prototypes' sample data neutral: real retailers, a real person and a phone number in the demo records become generic; the corporate pages are captured as published), then mounted in device mockups by `tools/studio-case-mocks.mjs` | `node tools/studio-case-shots.mjs <dir> [slug …] && node tools/studio-case-mocks.mjs <dir> [slug …]` — name the slugs to re-render only those; recapture `gemis-website` after a visible change to the corporate site |
| `assets/img/cases/<slug>/*.jpg` (37 stills) | frames of the case study videos, picked by scene | the ffmpeg commands in `docs/REDESIGN-REPORT.md` |
| `assets/video/case-studies/` `ManaGEM_`, `WasteMart_`, `SBS_`, `HomeAssist_` and `TransHex_explainer_*` (MP4, WebM, poster), and their stills in `assets/img/cases/<slug>/` | `tools/films/<film>.htm` (`managem`, `wastemart`, `sbs`, `homeassist`, `transhex`): each frame is `seek(t)` (`engine.js`), rendered by Playwright; the narration is `scripts/video-text.json` word for word in the ElevenLabs voice "ZanB October 2026" (South African English; `a/*-vo.mp3`); music synthesised by `music.py`; the screens are the neutralised prototype captures | the steps in `tools/films/README.md` |

Full rebuild, in order: `build-home` → `build-services` → `build-pages` →
`build-other` → `apply-chrome` → `apply-seo`. (`build-stories.py` is the shared markup library
the others import; running it alone only prints a summary.)

Rebuild the standalone bundle after **any** change to a root page or to
`assets/css/site.css` or `assets/js/site.js`, or it silently goes stale; rebuild
the studio bundle after any change under `studio/`.

Two traps in these builds:

- The studio build bakes a live SAST clock into every page it writes, so a rebuild
  always dirties five files with a one-line timestamp change. Restore that line in
  the files you did not otherwise touch, so the diff is only the real work.
- `build-site-standalone.py` takes its page list from `apply-chrome.pages()` and
  skips anything carrying a meta refresh, so redirect stubs never enter the
  bundle; a link to one is routed to the live site instead. It carries MP4 only
  (iOS needs it); the WebM sources are dropped at build time.

## Launch basics, both sites — keep these

- **Consent before analytics.** `assets/js/consent.js` (corporate) and
  `studio/assets/consent.js` load Google Analytics only after the visitor
  accepts; until `GA_ID` is set in **both** there is no banner. They share one
  storage key (`gemis-consent`), so one choice covers the whole origin. Do not
  add any other tracker, embed or third-party font to either site without
  routing it through the same choice and the privacy notices' cookies sections.
- **SEO lives in `scripts/seo.py`** (2026-11-24, `docs/SEO-IMPLEMENTATION.md`):
  every corporate page's title (≤ 60, unique), description (~120–160, unique),
  primary keyword, H1, share image and breadcrumbs. `apply-seo.py` writes them
  statically, with one JSON-LD graph per page (Organization and WebSite under
  the same `@id`s everywhere; WebPage/CollectionPage/AboutPage/ContactPage;
  BreadcrumbList; Service, Article or SoftwareApplication) and the sitemap. The
  generators still emit FAQPage, ItemList and VideoObject; they must **not**
  emit Organization, BreadcrumbList, Service or Article again. Every claim in
  seo.py is checked against the page's own record — no city but Cape Town, no
  price, rating or certification. A new corporate page needs an entry there:
  apply-seo leaves any page it does not list untouched. The hero H1s are
  the search headings; the homepage keeps the slogan in the label beneath, the
  studio homepage keeps "Designed to be built" as its display line under an H1
  kicker. `short_title()`/`fit_description()` in `build-pages.py` remain only
  as the generators' fallbacks. Validate JSON-LD against the schema.org
  vocabulary with `schema-dts` + `tsc` (schema.org itself is not reachable from
  the sandbox).
- **Root exports and bundles are `noindex`**: `gemis-site-standalone.html`,
  `gemis-studio-standalone.html` (their build scripts), the old exports at the
  root (`GEMIS Studio.html`, `GEMIS Work*.html`, `ManaGem.html`,
  `*-standalone.html`, `wastemart-driver.html`) and `tools/og-card.html`. Pages
  serves them publicly; they must never compete with the real pages.
- **The Discovery form** (home, Contact, Industries) carries a honeypot and a
  three-second minimum (added by `site.js`), and the email it prepares records
  the visitor's consent, as the privacy notice says it does.
- **The root `404.html`** sets a `<base>` at the site root before anything
  loads, because Pages serves it at the missing address itself; it also sends
  missing `/studio/` addresses to the studio's own 404.
- `scripts/build-other.py` recovers old page sections from git history: in a
  shallow clone it fails with "could not recover about.html" — run
  `git fetch --unshallow` first.
- **Both enquiry forms share `studio/assets/enquiry.js`** (validation, consent,
  honeypot, time trap). Change the rules there, not in one form.
- **Small accent text on light grounds** uses the deep variants: orange
  `#b34e00`, pink `#d70057`. Buttons on the pink carry ink `#16161a`. The bright
  `#ff7a12` / `#ff1f7a` stay for large type, lines and dark grounds.
- **A button on a navy ground is white** (white fill, navy type; the owner's
  instruction, 2026-11-24): the outlined `hx-btn--ghost` and the bar's
  `nav__cta` included, through the "BUTTONS ON NAVY ARE WHITE" block at the
  tail of `site.css`. Hover inverts to the outline. A new navy container goes
  in that block's lists; outlined buttons on white grounds keep their outline.
  It covers text actions too: an `.arrow-link` or `.cs__more` directly on a
  navy tile or inside a navy card is a white button, and so is the case card's
  `cscard__go` (outlined again on the white card). Check with pixels, not
  class names: an audit that only looked at `btn`-like classes missed all of
  these, and a white fill can hide a label an older rule keeps white.
- **The ManaGEM, WasteMart and GEMIS website studio case studies are showcases** (2026-11-24; the GEMIS website, 2026-11-25):
  `"layout": "showcase"` in `studio/src/cases.json` renders them with
  `renderShowcase()` in `tools/build-studio-case.mjs` — every section pairs its
  copy with a mockup of the real prototype screens (a split, alternating
  chapters, a wide figure, results), with its own SEO title, description, H1
  and Article JSON-LD. The old mockups and video stills are gone from them.
  Their copy uses only the case records and what the screens visibly show;
  the screens are sample data and each page says so. Never publish a capture
  that has not been through the neutralising in `studio-case-shots.mjs`.
  The GEMIS website case (`gemis-website`, the owner's request) is the corporate
  site itself, evidencing the Web Experience: its copy is sourced from
  `docs/REDESIGN-AUDIT.md`, `REDESIGN-REPORT.md`, `UX-REVIEW.md`,
  `SEO-IMPLEMENTATION.md` and `facts.md`; its results are build checks (pages,
  axe, links), and it says visits, enquiries and rankings are not measured.
  The studio home's **Selected work** shows WasteMart, ManaGEM and the GEMIS
  website, in that order (`projects` in `studio/src/index.html`; the about
  page's evidence strip follows it).
- **Case studies run edge to edge** (the owner's instruction, 2026-11-24): content
  starts where the logo starts and ends where the menu ends. On the studio the
  case sections and the work index (`studio/src/work.html`, and the card grid
  `build-studio.mjs` writes into it) carry no `max-width` container — only the 32px side padding the
  header uses; showcase sections open on `.sc-head` (title left, copy right). On
  the corporate site the hero takes the shell gutter (`clamp(20px, 3.2vw, 64px)`,
  the "HERO ON THE PAGE EDGES" block at the tail of `site.css`). Never centre a
  case study in a capped column again.
- **The case-study films** (the owner's instruction, 2026-11-26): ManaGEM and
  WasteMart are reworked — a South African voice, each film in its own brand
  (ManaGEM: indigo and gold, Outfit, the gem, the roofer and the crew from the
  owner's marketing repository; WasteMart: the app's teal on paper, Archivo,
  a collection route), and only **real** screens: the prototype captures with
  neutral sample data. Where no real screen exists (WasteMart's quoting,
  payment and scheduling) the film draws the process, never an invented
  interface. The second batch (same day) follows the same rules: SBS (red on
  white, the roofer, rain that becomes enquiries) shows ManaGEM prototype
  screens and says on screen that ManaGEM is the product its system became;
  HomeAssist (blue, a pipe system, the plumber) and Trans Hex (black and blue,
  five sources converging) show no screens at all, because none exist in the
  repository, and no figure. The line above each page's stills says which
  (`WALK_NOTE` in `build-pages.py`). Sonke and Tore's are still the earlier
  cut: their voiceovers were not generated (ElevenLabs' free tier was busy). The voice
  was generated on ElevenLabs' free plan: the licence is the owner's to confirm.
  The film sources are `.htm` so the link check and the chrome walk skip them.
  **GEMIS is said like the word "gem"** (the owner's correction, same day): in
  any text sent to the voice, spell it Jemmis; captions and transcripts keep
  GEMIS. The five films had the twelve sentences that say the name re-voiced
  and spliced in (`tools/films/splice.py`). The Studio's five matching case
  studies play the same films (`"video"` in `studio/src/cases.json`, the
  `film()` section in `build-studio-case.mjs`); the studio bundle carries them
  as MP4 blobs, so both single-file copies open on any device with no network.
- **The Studio's Insights page** (the owner's request, 2026-12-07):
  `studio/insights.html` with two tabs, **Articles** and **Ad videos**
  (`#ads` opens the second; without JavaScript both panels show), and one page
  per article, `studio/insight-<slug>.html`. All of it comes from
  `studio/src/insights.json`, rendered by `tools/build-studio-insights.mjs`
  into the shells `studio/src/insights.html` and `article.html`; "Insights" is
  in the studio menu. The three articles state only what the services page
  publishes about the Teardown and the other steps, and name only projects in
  `cases.json`: no statistic or client is invented. The two adverts for the
  Teardown are vertical 1080×1920 films in `studio/assets/ads/`
  (`tools/films/ad-five-days.htm`, `ad-evidence.htm`; render with
  `SIZE=540x960@2`), ZanB voice, captions burned in; the ranked list in the
  second shows the deliverable's format, not a client's findings. Article and
  advert CTAs go to `contact.html#teardown`, never the homepage enquiry form.
- **New studio pages** go in `sitemap.xml` (unless `noindex`) and in
  `PAGES` in `tools/build-studio-standalone.py`. New corporate pages go in
  `sitemap.xml`; the chrome walk finds them by itself.

## Redirect stubs

`solutions.html`, `work.html`, `managem.html`, `brand-studio.html`, `services.html`,
`about.html`, `case-studies.html`, `wastemart.html`, `insights.html`,
`solutions/bespoke-software/` and `solutions/managem/` are redirect stubs, not pages —
they keep old bookmarks and search results working. They carry
`<meta name="robots" content="noindex">`, stay out of `sitemap.xml`, and stay out
of the standalone bundle's `PAGES`.

Auditing one in a sandbox reports `document-title` and `html-has-lang` falsely: the
meta-refresh fires before axe runs, so it measures the failed navigation. Re-run
against the file's own bytes with the refresh stripped.

## One design system — the reference language (SITE v4), at the tail of `site.css`

The stylesheet was written page by page and the layers contradict each other.
The decisions now live in the last blocks: **HOME v4** (the home page, scoped to
`.hx`) and **SITE v4 — the reference language on every page** (2026-10-28) with
its short passes after it. Put a change to colour, type or spacing there. The
**BRAND v3** block beneath them (the Apple-like system) is what SITE v4 overrides;
its component notes below still describe the markup, but the look on every page is
now the owner's reference: midnight navy `#0a1230` (`--svn`) and white tiles,
Montserrat site-wide, uppercase light headings, 11px tracked uppercase labels for
every eyebrow and numeral, square uppercase buttons, "+" lists, cards as stepped
blocks (navy on white tiles, white on navy, `clip-path` notch top right, so their
content starts under it), the navy sub-nav strip, stats as light numerals.

- **Every page opens on `hero_block()`** (`scripts/build-stories.py`): the white
  strip under the bar with a tracked line (or markup — the service breadcrumb,
  the article's meta — used as it is), the white L-block with the kicker and the
  two-line title (`.hx-rise` words rising in turn; on `.hx-phero` the title wraps
  inside the block), the midnight field with the hatch, `cluster()` and two
  streaks behind, then the copy and the `.hx-btn` actions left and a visual right:
  `video_block()` (story and ManaGEM — the still, a muted hover preview, the play
  chip, the duration), the service drawing in a white stepped card
  (`hx-phero--draw`), or a pictogram (`picto(key, 'hx-picto--w hx-picto--xl')`).
  A story passes its status as `aside`. The hand-written pages (`contact.html`,
  `industries.html`, `privacy.html`, `terms.html`, `404.html`) carry the same block by hand and
  load `home.js` for the parallax and the timeline.
- **Pictograms** (`PICTO` in `build-stories.py`, 21 silhouettes filled with the
  vertical hatch) replace every photograph and composite outside the case-study
  stills: products (`PICTO_FOR_PRODUCT`), the article heroes (`PICTO_FOR_TAG`), the
  page openers. **The insight cards** (`post_cards()` in `build-services.py`,
  `.post--img`, the owner's instruction 2026-11-26) open on an image instead: a
  still from the case study behind the article (`ARTICLE_STILL`, beside
  `ARTICLE_STORY`), edge to edge under the notch, cropped 9:4 from the top so the
  still's burned-in caption stays out; then the meta, the title and two lines of
  standfirst — no chips on the card. The sprite with the symbols and the two hatch patterns is part
  of the footer chrome (`SPRITE` in `apply-chrome.py`), so it is on every page.
- **Navy tiles** are `.band-wash`, `.band-tint`, `.band-ink`, `.sq`, `.convert`,
  `.endnote`, `.prin`, `.go`, `.words`, `.built`; everything else is white. Text
  inside a navy tile is white whatever element carries it — when a new
  component's text disappears on navy, add its class to the SITE v4 colour lists.
- The closing tiles (`.convert`, `.endnote`) are a two-column grid inside the
  gutter: the title left, the copy and the actions right.
- The Industries photo strip is gone; `.stmt` is the navy statement tile.

The Brand v3 notes that follow are kept for the markup they describe. Its selectors carry `:not(#_)` to beat older, more specific rules without
`!important`; a rule that must outrank another v3 rule doubles it (`:not(#_):not(#_)`).

- **Tiles.** Every section is an edge-to-edge tile and the colour change is the
  divider: white (`.band`), parchment `#f5f5f7` (`.band-wash`, `.band-tint`,
  `.trust`, `.words`) and deep navy `--tile-1 #0b2642` (`.band-ink`, `.prin`,
  `.sq`, `.built`, `.convert`, `.endnote`, the story and ManaGEM heroes). The
  footer is navy too; after a navy closing tile it steps to `--tile-3` so the
  two read apart. No gradients, no corner accents, no shadows on cards or type.
- **One accent.** The dark blue `--primary #16395e` is every link and every
  filled pill on light surfaces; on navy tiles links are `--primary-on-dark
  #8fc1f5` and the filled pill is white with navy text. Ink `#1d1d1f`, ink-2
  `#424245`, ink-3 `#6e6e73` (4.66:1 on parchment — do not lighten it).
  Hairline `#e0e0e0`. The old tokens are remapped (`--navy`, `--navy-deep`,
  `--wash`, `--rule`), so older components follow.
- **Type.** Inter (variable, self-hosted, OFL) standing in for SF Pro: headlines
  600 with tight tracking (hero 56px → 40px at 1068px → 34px → 28px under 420px),
  body 17px/400/1.44 with `-.022em`, taglines 21px. Eyebrows are 14px/600 in
  ink-3, normal case. Weight 500 does not exist in the ladder; `strong` is 600.
  Tabular figures on every number read as a number.
- **Heroes are centred product tiles**: eyebrow, a two-line title
  (`two_lines()`), the tagline, two pills (filled + ghost), and the product
  beneath — `composite()` in `build-stories.py`, app windows and a phone cut
  from the case-study video stills in `assets/img/ui/` (each marked sample data
  in its video), resting on the tile with the system's single shadow
  `rgba(0,0,0,.22) 3px 5px 30px`. Never invent a dashboard. The Solutions
  drawings sit in a white window card the same way. Industries, Contact, 404 and
  Privacy open on plain white.
- **The chrome.** The global nav is a 48px navy bar (`--nav-bar #071b31`),
  sticky and in flow (so no page needs `--hero-top` clearance); 13px white
  links; the Solutions and Products flyouts are navy sheets with 19px/600
  entries. Each discipline in the Solutions flyout carries its hatch pictogram
  (`_B.picto(slug)` in `_service_items()`), and each product in the Products
  flyout carries its image from `assets/img/menu/` (the owner's instruction,
  2026-10-28 — the one place product mockups appear outside the case stills). Story pages, the Case Studies index, the nine service pages and
  ManaGEM carry a frosted **sub-nav** (`subnav()` in `build-stories.py`,
  emitted first in `<main>`): the page's name, its chapters, one small pill;
  sticky under the bar, parchment at 80% with blur, navy over a navy hero
  (`:has()`); under 900px only the name and the pill remain. Anchors carry
  `scroll-margin-top: 112px`. The footer is **FOOTER v6** (2026-11-24, the
  owner's reference; `FOOTER` in `apply-chrome.py`, class `.ftr`, its block at
  the tail of `site.css` — the older `.foot` rules are dead): light ground
  under a navy rule; the logo and slogan left and the one action right; four
  plain link columns; then the legal bar over a hairline. No newsletter field:
  there is no list. The giant 3D GEMIS wordmark was removed at the owner's
  request (2026-11-24) — do not bring it back.
- **Surfaces.** Cards (`.cscard`, `.selw__card`, `.post`, `.prod`, `.dec`,
  `.flow__step`, `.sol__card`, `.sd__item`, `.cs__main` …) are white, 1px
  hairline, radius 18, 24px padding, no shadow, no hover lift. Tags are 12px
  hairline pills. Play controls are the translucent grey chip
  `rgba(210,210,215,.64)` with blur. Inputs are 17px, `#d2d2d7` border, radius
  11, a 3px focus ring. Buttons press with `transform: scale(.95)`. Section
  heads (`.sec__head` and the `*__head` variants) are centred stacks.
- **The logo** (redesigned 2026-11-03) is the stone: six facets — three
  crown, three pavilion — cut from one colour with light between them, beside
  GEMIS in Montserrat 600 and GEM INFORMATION SYSTEMS in 500, both outlined
  to paths so no file depends on the font. It is one `currentColor` symbol
  (`#gemisLogo`, viewBox `0 0 234.6 40`) in every page's sprite, white on the
  bar and the footer, navy on light. The files are in `assets/img/logos/`
  (`gemis-logo.svg`, `gemis-logo-stacked.svg`, `gemis-mark.svg`, and PNGs in
  navy, white and stacked) and the favicon is the stone in white on the
  midnight square. The generator is `tools/make-logo.py` (python3.13 with
  fonttools and brotli; it writes the SVGs, the sprite symbol and the
  favicon): the stone is six convex polygons inset by 1.1 units on a 64 box;
  rebuild the PNGs from the SVGs if the mark changes. The
  same script, given a second directory, writes the studio's stone in the
  studio's colours — crown pink `#ff1f7a`, pavilion orange `#ff7a12` — as
  `studio/assets/mark-colour.svg`, `mark-white.svg`, `favicon.svg` (on the
  studio's ink) and the `gemis-studio-logo.svg` lockup; the touch icon and
  `assets/img/logos/gemis-studio.png` are rendered from those.
  **On the website the logo is the name only** (the owner's instruction,
  2026-11-26): the stone and GEM INFORMATION SYSTEMS on one line, no GEMIS
  wordmark — `assets/img/logos/gemis-logo-name.svg` (380.3 × 30, drawn by
  `make-logo.py`). `apply-chrome.py` writes it into every page as the
  `#gemisLogo` symbol and sets every `<svg class="logo">` viewBox to match
  (`--check` covers both), so redraw the file, then re-run apply-chrome. It
  stands 22px tall in the bar — its capitals the size of the 13px menu
  labels' (the owner found 28px too big, 2026-11-26) — 19px under 620px and
  16px under 380px, and 26px in the footer (20px under 620px). The menu
  labels never wrap (`white-space: nowrap`). The bar is the logo and the
  drawer below **1200px** (the bar's rules in the `max-width: 1199px` blocks;
  the sub-nav still collapses at 900px); from 1200 to 1439px the menu gap
  tightens to `clamp(16px, 1.6vw, 34px)` so the whole menu stays on one line. The brand pieces (letterheads, signatures, cards,
  the logo kit) and the Organization logo in the JSON-LD keep the two-line
  lockup with the GEMIS wordmark.
- **Rhythm** is `--sec-y` (56–80px) on both edges of every tile. Shell 1440px.
- **Case study pages** are built from `scripts/cases.py` (navy hero with
  status, composite and Play story, overview, business challenge, strategy and
  approach, outcomes split into delivered / verified / intended, related work,
  tailored enquiry). Only the client-confirmed metric is a number; a section
  with nothing verified is omitted.
- **Every hero title is two lines**: the generators pass the title through
  `two_lines()` in `build-stories.py`, which breaks it once where the halves are
  most even (after a full stop, colon or comma when close) with a
  `<br class="h1-br">`; the title does not wrap on its own above 620px, where the
  break is dropped and it wraps naturally. `contact.html` and `industries.html`
  carry the break by hand. A single-word title (HomeAssist, WasteMart) stays one
  line. A story page's endorsement chapter is itself `.unconfirmed`, so an
  unapproved line removes the whole band rather than leaving an empty one.

- **The reference kit** (from the owner's screenshots in `qa/design-refs/`) runs on
  every page: `.srows/.srow` numbered ruled rows for anything ordered (services,
  steps, founders, reasons), `.feats/.post` ruled features for anything with an
  image (articles, case studies, products), `.rlist` ruled link lists, `.plusgrid`
  (`--tr`, `--br`) corner accents (hidden under Brand v3), and `.endnote` as the closing band. The
  helpers `srows()` and `feat()` in `scripts/build-stories.py` emit the markup.
- **Three more references** (`qa/design-refs/stories-panel.png`, `timeline.png`,
  `testimonials.png`) set: the stories panel (`stories_section()` — on the home's
  partnership section, on a navy tile, never black) and the horizontal
  timeline (`tline(steps, label)` — How we work, the six stages, Contact's next
  steps, About's milestones). The old "Client stories" stage is gone with its
  invented entries; the homepage carries **In their words** instead. Any tabbed stage is a
  `[data-stage]` driven by `assets/js/home.js`; `data-auto="0"` turns off the
  auto-advance. Section headers (`.sec__head`) carry the ruled, plus-marked
  bottom edge the references share. The three founding clients on the stories
  panel carry a "Founding client · since <year>" tag (`stories__tab--founding`).

- **The evidence kit** (case-study-led redesign, `docs/REDESIGN-AUDIT.md` and
  `docs/REDESIGN-REPORT.md`): `flow(steps, label)` draws a workflow as a chain of
  steps; `walk(items, base, slug)` lays out video stills with captions that say
  "Illustrated in the case study video"; `decisions(items)` renders
  challenge / decision / rationale / evidence cards; `cscard(s, base, i)` is the
  **one case card** (2026-11-03, **CARDS v3** at the tail of `site.css`), the
  indexed dossier: a numeral and the industry in a tracked header (kept clear
  of the notch), the still mounted in a hairline frame with the duration and
  a white play chip (a muted preview plays on hover via `[data-preview]` in
  `home.js`), the name large and light over a hairline, the one-line
  headline, then the status (short form — `Live · since 2014`, `Delivered
  2018` — green dot when live) and a full-width square arrow action; a faint
  hatch in the corner. Navy on white tiles, white on navy, through the
  `--cbg/--cfg/--cline` custom properties on `.cscard`. The role and the
  capability chips are not on the card — the page carries them; the index's
  filter reads the `data-industry` / `data-capability` attributes on the
  article. The same card is used by the index, the home carousel
  (`.hx-rail__item` wraps it), related rows, service pages and articles. The
  homepage is its own design (see below).

- **The home page** (`scripts/build-home.py`, 2026-10-28) follows the owner's
  reference screenshots and videos (committed at the repository root as
  `Screenshot 2026-10-28 *.png`, `gemsi redesign referemnce (1).mp4` and
  `hero view.mp4`): midnight navy `#0a1230` and white, Montserrat (OFL,
  `assets/fonts/montserrat-latin.woff2`), stepped blocks cut with
  `clip-path` notches, giant numerals, "+" lists on hairlines (`.hx-plus`),
  pictograms as silhouettes filled with vertical hatch lines (`PICTO`, the
  `hxHatchN`/`hxHatchW` patterns, `.hx-picto`), statements and quotations with
  a hanging first line (`text-indent`). **No photographs and no product
  mockups**: the objects are vector art and motion — the isometric block
  cluster (`cluster()`, three layers drifting), light streaks, a dotted field,
  the scroll cue; all static under reduced motion. Every rule is scoped to
  `.hx` in the **HOME v4** block at the tail of `site.css`; headings, links
  and buttons inside it are set with doubled `:not(#_):not(#_)` so the
  site-wide rules do not reach them. The bar and the footer are untouched (the
  owner's instruction). **Every section opens on the site's section head**
  (`sec_head()` in `build-home.py`: the numbered kicker and the uppercase light
  title left, the lede and an action right, a hairline beneath — the same
  pattern as every other page; the giant word openers of the first pass are
  gone, `opener()` in the library is unused). Sections, in order: the hero
  (white strip, white L-block with the headline, the partnership tag, the
  cluster), the statement, the numbers (three confirmed figures) with the
  client marks, proof (the client marks), Solutions (the white card + "+" list — hover or focus a discipline to bring
  its pictogram into the card, `[data-svc]` in `home.js`; the case studies are
  seven video tiles on a scroll-snap carousel with a counter and circle
  controls, `[data-rail]`; each reads its page or plays its video), How we
  work (the four stages), the case studies, In their
  words (the shared stage, restyled), the principles (verbatim, as four stepped
  blocks with pictograms), Our thinking (the three articles), Contact (the
  steps as a "+" list and the form in a white stepped block). Every other
  page follows the same language through SITE v4 (above).

Re-run the audit after a change: `node tools/audit-ui.mjs` prints the distinct
font sizes in use and the padding/ground of every section on every page.

## The UX pass (SITE v5, 2026-11-03) — keep these

`docs/UX-REVIEW.md` records the review (against the UI/UX Pro Max skill in
`.claude/skills/ui-ux-pro-max/` — query it before a UX change) and every
decision. The rules that must survive later work:

- **Type:** body 16px, ledes 17px, labels 12px, card copy 15px, a measure of
  56–68 characters. Do not set `font-size` on bare `main p` or `main h3` at
  tripled specificity: component rules (the tiles, the quotation, the cards)
  are doubled and would lose.
- **One primary action**, named **Book a discovery session** everywhere (the
  sub-nav pill says *Book a session*; under 620px it shows *Book*). It is
  the last item in the bar on every page (`nav__cta` in `apply-chrome.py`).
- **The current page is marked** (`aria-current`, set by `site.js`).
- **The home runs** hero (with the three figures) · proof · solutions · how
  we work · case studies · in their words · principles · insights · contact;
  navy never adjoins navy.
- **The enquiry form** validates on blur and shows a focusable error summary
  (`#discoverySummary`); keep the container when touching the form.
- Story openers carry a breadcrumb (`B.crumbs`); both stages carry a pause.

## Brand assets outside the pages

`brand/` holds the brand pieces, all generated (`brand/README.md` has the specs):

- **Email signatures** in `brand/email-signatures/`, by `tools/make-signatures.py`,
  then `node tools/render-signatures.mjs`: one table-with-inline-styles HTML per
  person, a PNG of the whole signature, a `.txt` version, a preview page with copy
  buttons (live at `brand/email-signatures/`) and a README with the install steps.
  The design is the stepped block on its side: one hosted image per person, the
  midnight art panel (`assets/img/email/sig-<slug>.png`, from the SVG in
  `assets/img/email/src/`: the hatch, two streaks, the stone, the initials as a
  giant light numeral, the notch), the white panel with the name in the uppercase
  light heading and the "+" contact list, and the navy strip with the slogan and a
  LinkedIn link (no call to action: the owner's choice, 2026-11-24).
- **Letterheads** for GEMIS and for GEMIS Studio (A4 PDF + Word each; the studio's in
  its own language: the coloured stone, Manrope and JetBrains Mono, the pink and
  orange shards, the E. / W. / A. keys), **meeting backgrounds** for Zoom and Teams
  (1920×1080 JPEG: navy, the team standard, and light, plain and per person with the
  name and role; the centre kept calm for the person, the hatch coarse so video does
  not shimmer), **LinkedIn banners** (the GEMIS company page; the studio's showcase
  page in the studio's language; 1584×396 profile covers per person, navy and light, to the researched
  rules in `docs/LINKEDIN-BANNERS.md`: one message, the person's `focus` from
  `staff.json`, never the name, title or email; everything that matters between
  x 620 and 1270; their pictogram in the white block), the **Facebook page cover**
  (851×315 and 2×, the slogan in the hero's white stepped block inside the phone-safe
  centre; `docs/FACEBOOK-COVER.md`) and **business
  cards** (90×50 mm + 3 mm bleed, print PDF per person), all by
  `node tools/make-brand-print.mjs`, which draws them from the site's art (the
  logo, the stone, the hatch, the dotted field, the streaks and `cluster()` from
  `build-stories.py`). The Word file carries the letterhead as a full-page image
  behind the text and embeds the static font cuts in `brand/fonts/` (made by
  `python3 tools/make-static-fonts.py`, byte-stable on a re-run); `writeWord()`
  post-processes every Word file so Word keeps the fonts on save and the font keys meet the schema
  (docx-js writes them in lower case, and LibreOffice then ignores the fonts).
- **The logo kit** in `brand/logos/`, by `node tools/make-logo-kit.mjs`: every
  variant of both brands (horizontal, stacked, wordmark and stone in navy, white and
  black; the studio logo in colour, reversed, white and black; the tiles on navy or
  ink, the avatars and app icons) as SVG with real colours and a tight viewBox, and
  transparent PNGs at fixed widths, with a preview sheet (`brand/logos/`) and a zip
  written with fixed dates so a re-run changes no bytes. It reads the masters, so
  re-run it after `tools/make-logo.py`.
- The team is `brand/staff.json`, shared by the signatures and the cards, in the
  Our Story order. The addresses follow the team's pattern, first name @gemis.co.za;
  Graeme's, Byron's and Sebastian's were given as names and roles only (2026-11-24).

`brand/` is outside the chrome walk in `apply-chrome.pages()`, so those pages never
get the header and footer and never enter the standalone bundle. No phone numbers
there either.

## CSS is shared across pages — scope restyles

Several component classes are used by more than one page. Restyling one page's
instance without scoping silently changes the others:

- `.rows` / `.row` — `index.html` **and** `industries.html`
- `.chips` — `index.html`, `about.html`, `services.html`, `insights.html`
- `.strip` — six pages

The homepage service rows and the services accordion are scoped as `.rows--svc`
and `.acc` for exactly this reason. Before restyling a class, grep for which pages
carry it, then check the other pages match none of the new rules.

## Scroll reveal

`[data-reveal]` is `opacity: 0` until `site.js` adds `.is-in`; `--d` staggers it.
There is a `<noscript>` fallback that reveals everything. Anything that must be
readable without JavaScript has to work with the class never arriving — decorative
accents may stay undrawn, but content may not stay invisible.

The studio's sibling pages carry no React runtime, so `tools/build-studio.mjs`
injects the same observer as `SIBLING_JS`. A `data-reveal` added to a sibling page
without that is permanently invisible.

## Checks worth running before a PR

Chromium is at `/opt/node22/lib/node_modules/playwright`; `PLAYWRIGHT_BROWSERS_PATH`
is already set, so never run `playwright install`.

- axe across the changed pages, with reveals forced in and accordions forced open
- widths 360 / 620 / 900 / 1024 / 1440 / 1920: no horizontal overflow, no clipped
  text, no JS errors
- the internal link graph — `node tools/check-links.mjs` (every page at any depth), 0 broken
- JavaScript off, and reduced motion, on anything that animates

Every page is axe-clean at serious/critical. The `mailto:` link inside a paragraph
that used to fail `link-in-text-block` is underlined now (`main p > a:not([class])`),
so a prose link never depends on colour alone — keep it that way.

Measure contrast from rendered pixels when the mark is a stroke rather than a fill
— a `-webkit-text-stroke` numeral reads as a meaningless 1:1 from its `color`.

## Content

`CONTENT-TODO.md` lists what is provisional and what still needs a decision. The
open one that keeps mattering: the studio enquiry form at `/studio/#enquire` shows
a success state and **discards what the visitor typed**. Do not route new calls to
action into it until that is fixed.

Never invent a client, a testimonial, a statistic or a case study. Everything on
the site has to be traceable to something already in the repository, and every
figure to `scripts/facts.md` (50+ systems, 5+ sectors and ManaGEM's "nine days to
two" are confirmed there; the sector count is **5+**, not 10+). Anything facts.md
does not confirm — the partner designation — is a hideable TBC in
`scripts/stories.py`, shown only under `?review=1`. The six team members on
Our Story show their names and the line under each: confirmed by the owner
(2026-10-28, recorded in `scripts/facts.md`). **There is no phone number
anywhere on either site** (the owner removed it, 2026-10-23): no `tel:` link,
no number in copy, on the corporate pages or in `studio/src/`.

**Endorsements are quotations, never written here.** `scripts/stories.py` reads
them character for character from `_project/assets-incoming/content/endorsements.md`
(or `scripts/endorsements.md`) — direct quotes from gemis.co.za — into
`ENDORSERS[...]['line']`. The three lines are in `scripts/endorsements.md` now
(supplied by the owner, 2026-10-22). A person with no line in that file has no
card on the story and ManaGEM pages, and their homepage slide shows the italic
"Quotation to follow." (`.cs__pending`, a hideable TBC). Names, titles and companies come from `scripts/facts.md`
(Keshan Patel, CEO, HomeAssist (Pty) Ltd · Ryan Smith, SBS Waterproofing, no
title · Philippine Francke, Managing Director, HashTopic). Never use the word
"testimonial" in visible copy or in class names.

**The five signed letters** (the owner's PDFs at the repository root,
`Testimonial 1–5 … .pdf`, 2026-12-05) are a second source for quotations
(2026-12-07): `endorsements.md` now also holds one excerpt each, copied
exactly, from Ryan Smith's letter about the SBS system (`ryan-smith-letter`,
found by its own heading), Jacob Segale (Sonke) and Nolitha January (Tore's);
only the `>` lines of a block are the quotation. The home and Case Studies
stage shows five people (`ENDORSEMENT_ORDER`); every case study with a
quotation carries it with its outcomes (`out__words`), and SBS carries both of
Ryan Smith's. Trans Hex and WasteMart have none. The Studio shows the same
words from the `quote` fields in `studio/src/cases.json`: on each case page,
and as the **In their words** band (`quotesBand()` in `build-studio-case.mjs`)
on the studio home and work page. Tore's letter still has an unfilled
"[duration of project]" in its first paragraph: never quote from that
paragraph. The PDFs themselves are public on Pages and carry the signatories'
phone numbers and email addresses — the owner's decision to keep or move.

## Site map (navigation)

**Solutions** (`docs/SOLUTIONS-REPORT.md`): the directory is a nine-into-one hero
drawing, a numbered index (what each discipline is for, when to choose it), an
illustrative six-stage "work together" track, evidence from three projects, seven
"start from the problem" pathways, a quotation and a centred close. Each service
page picks its own section order from the components in `build-solutions.py` and
has its own CSS-only hero drawing (`DIAGRAMS`). Evidence modules must say why the
project is relevant **on that page** and only cite what its case record states —
Trans Hex and Sonke record no Azure and no Power BI. Service CTAs link to
`contact.html?service=<slug>`, which `site.js` uses to pre-select the topic.
`scripts/services.py` now holds only slug, name and the navigation line.

Run axe with the page list — `SP=<scratch> node axe-all.mjs <page> <page> …` takes
its pages as arguments and silently checks nothing without them.

Home · Case Studies (`work/` — hero, stats, the filtered card grid with
Read/Play, **How GEMIS approaches projects** as the four-stage ledger
(`stages(SV.WAYS)` in `build-stories.py`: one ruled line, four hairlined
columns, a light numeral, the stage, the copy), **In their words** (the shared
`in_their_words(base)` stage, the same as the home's), then the centred
"Your project" conversion band (`.convert` is centred everywhere); the
ManaGEM featured block is gone; the video overlay is `#videoModal`, opened by
any `[data-watch]`) · Solutions ▾ (`solutions/` + nine `solutions/<slug>/`
service pages, built from `scripts/solutions.py`) · Products ▾ (`products/`: ManaGEM at `products/managem/`, Design
Studio at `studio/`, Technical Academy at gemis.tech) · Insights (`insights/`, three
articles, each linking the case study behind it) · Our Story (`our-story/`; the nav
label and the page name match — keep them that way) · Contact. `solutions/bespoke-software/`, `solutions/managem/` and
`insights.html` are redirect stubs now.
