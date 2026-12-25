# HYRON coming soon page

    npm install
    npm run dev      # local development
    npm run build    # production files in dist/

## Where things are

- `index.html`: all content
- `src/styles/`: `base` (brand colours, shard shape), `layout` (portrait and landscape compositions), `components`
- `src/motion/`: `entrance` (opening sequence), `pointer` (parallax)
- `assets/`: original brand files, untouched. The logo and favicon use the vector paths from `Hyron Electric Logo.ai`.

## Replacing the bike

The bike is teaser artwork, not a HYRON product. To use the real one, replace these files in `src/images/`:

- `bike-lit-1800.webp`, `bike-lit-1000.webp`: transparent background, lamps on
- `bike-off-1800.webp`, `bike-off-1000.webp`: same framing, lamps off (or a copy of the lit files)
- `bike-reflection.webp`: floor reflection

Keep the 1800 x 1074 framing with the tyres near the bottom edge, or update the ratio and offsets under `.bike` in `components.css`.

`tools/bike-teaser/` holds the 3D source of the current artwork. The website does not need it.
