# The Facebook page cover: what the guidance says, and how the GEMIS cover follows it

Researched 2026-12-11. The sources are third-party guides (Meta publishes no pixel-exact
safe zone and adjusts the layout without notice), and they disagree on some numbers, so
the design takes the cautious reading.

| Rule | What the guides say | What the cover does |
|---|---|---|
| Size | Upload canvas 851×315; shown about 820×312 on a desktop and 640×360 on a phone. Some guides suggest 820×360. | `GEMIS-Facebook-Cover-851x315.png`, and `GEMIS-Facebook-Cover.png` at 2× (1702×630) for sharp screens. PNG, because the cover is type and flat colour. |
| Phone crop | A phone keeps the full height and crops the sides: about 90 px off each side, leaving a central safe area of roughly 560–640 px. | The slogan, the logo and the site sit in a block from x 196 to 656, inside the central safe area. The cluster, streaks and dotted field at the edges may be cropped without loss. |
| Profile picture | Overlaps the lower left on a desktop (about a 176 px circle). | The lower left carries only the dotted field; the block ends above it. |
| Message | One clear message in the brand's colours; no clutter; no stock photography. | One message, the slogan, in the site hero's white stepped block on the midnight navy, with the logo and the site. |

Rebuild with `node tools/make-brand-print.mjs` (`facebookCover()`). Check the page on a
phone after uploading.

## Sources

- https://contentstudio.io/blog/facebook-cover-photo-size
- https://socialsizes.io/facebook-cover-photo-size/
- https://alejandrorioja.com/facebook-cover-photo-guidelines/
- https://snappa.com/blog/facebook-cover-photo-size/
- https://www.outfy.com/blog/facebook-cover-photo-size-guide
- https://buffer.com/library/facebook-cover-photo/
- https://blog.hubspot.com/marketing/facebook-cover-photo-size-best-practices
- https://www.adobe.com/express/learn/blog/facebook-cover-photos
- https://www.ionos.com/digitalguide/online-marketing/social-media/facebook-cover-photos/
