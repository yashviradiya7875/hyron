# HYRON coming soon page

    npm install
    npm run dev      # local development
    npm run build    # production files in dist/

## Where things are

- `index.html`: all content
- `src/styles/`: `base` (brand colours, shard shape), `layout` (portrait and landscape compositions), `components`
- `src/motion/`: `entrance` (opening sequence), `smoke` (Three.js smoke, horizon and wet floor), `pointer` (parallax)
- `assets/`: original brand files, untouched. The logo and favicon use the vector paths from `Hyron Electric Logo.ai`.

## Replacing the bike

The bike is teaser artwork, not a HYRON product. To use the real one, replace these files in `src/images/`:

- `bike-lit-2400.webp`, `-1800`, `-1000`: transparent background, lamps on, headlamp glow included in the image
- `bike-off-2400.webp`, `-1800`, `-1000`: same framing, lamps off (or a copy of the lit files)
- `bike-spin-2400.webp`, `-1800`, `-1000`: lamps off, wheels blurred (or a copy of the off files)
- `bike-reflection.webp`: floor reflection

Keep the 1800 x 1074 framing with the tyres near the bottom edge, or update the ratio and offsets under `.bike` in `components.css`.

`tools/bike-teaser/` holds the 3D source of the current artwork. The website does not need it.

## Font

The page uses Instrument Sans (free, open licence), the closest match to Aeonik. To use Aeonik itself, buy a web licence from CoType Foundry, add the files with an `@font-face` rule in `src/styles/base.css`, and put `'Aeonik'` first in `--font`.

## Before launch

In `index.html`, change `og:image` from `/og.jpg` to the full address, such as `https://your-domain.com/og.jpg`. WhatsApp and Facebook need it to show the preview picture.
