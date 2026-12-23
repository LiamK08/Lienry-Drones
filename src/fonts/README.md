# Fonts

Two families, self-hosted, both under the SIL Open Font License 1.1 (`PT-SERIF-LICENSE.txt`, `INTER-LICENSE.txt`).

| File | What it holds | Cut from |
| --- | --- | --- |
| `pt-serif-regular.woff2` | PT Serif, regular (ParaType) | `@fontsource/pt-serif` |
| `pt-serif-italic.woff2` | PT Serif, italic | `@fontsource/pt-serif` |
| `inter-text.woff2` | Inter 400 to 600 with its optical size axis, in the characters the site's own words use | `@fontsource-variable/inter` |
| `inter-more.woff2` | The same, for the rest of its characters: accented letters mostly, fetched when one is typed or shown | `@fontsource-variable/inter` |
| `inter-light.woff2` | Inter 300, for large figures (`font-figure`, `.numeral`) | `@fontsource-variable/inter` |
| `inter-italic.woff2` | Inter italic 400, for the footer's tagline | `@fontsource-variable/inter` |

`python3 scripts/fonts.py` cuts them from the packages in `node_modules` (it needs `pip install fonttools brotli`).
Every letter keeps its shape, width and kerning; what goes is hinting, weights and layout features the site never
uses. PT Serif's licence reserves its name for the unmodified font, so inside the file it is called Lienry Serif.

`src/app/globals.css` declares them, with `font-display: swap` and Times and Arial cut to the same widths and heights
as stand-ins. `src/components/site/FontPreloads.tsx` asks for the first three from the page's head, after its styles
and its first picture: asked for before them, as `next/font` does, they hold a phone's first screen back by half a
second. When the site's words need a character `inter-text` does not hold, add it to `TEXT` in the script and run it
again, and copy the range it prints into `globals.css`.
