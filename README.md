# The Paintbrush

Portfolio website of Fairuj Anika Riya. Plain HTML, CSS and JavaScript, with no build step.

## Put it online with GitHub Pages

1. Push these files so that `index.html` is at the top level of the repository.
2. On GitHub open **Settings > Pages**.
3. Under **Branch** choose `main` and `/ (root)`, then **Save**.

To preview it on your computer, open `index.html` in a browser.

## Where things are

| File | What it holds |
|---|---|
| `index.html` | Page text, artist photos, achievement cards, contact links |
| `data.js` | Gallery pieces: file number, title, description |
| `style.css` | Colors, fonts, layout |
| `app.js` | Scrolling, galleries, menus |
| `doves.js` | The two doves that fly in the background while scrolling |
| `art/` | Artwork, one folder per style |
| `img/` | Photos, cutouts, backgrounds, brand logos |

## Add an artwork

1. Save two JPGs in the style's folder, such as `art/crafts/9001.jpg` (about 1500 px) and `art/crafts/9001-s.jpg` (about 760 px).
2. Add a line to that style in `data.js`: `['9001','Title','One-line description.'],`

## Change the name font

The names use Abril Fatface in place of Bropella, which is a paid font. With a licensed web font, save it as `fonts/bropella.woff2` and follow the note at the top of `style.css`.
