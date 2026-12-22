# nelsonbrumaire.com

Nelson Brumaire's resume site. Plain HTML, CSS and JavaScript with no build step: open `index.html` or serve the folder.

| File | What it is |
|---|---|
| `index.html` | All the text. Edit the words here |
| `styles.css` | The look. Colors are the variables in `:root` at the top of the page styles |
| `js/bambutton.js` | The 3D Bambutton that comes apart on scroll (`js/bambutton-model.js` is the simplified CAD, `js/three.min.js` is three.js 0.149, MIT) |
| `js/warehouse.js` | The conveyor, rack and robot animation |
| `js/page.js`, `js/kit.js` | Scroll reveals and small helpers |
| `images/site/` | Images the page uses |

To add an app, copy one `<a class="app">` block in `index.html`, change the name, text, link and background, and put its two screenshots in `images/site/`.

After changing `styles.css` or a file in `js/`, raise its `?v=` number in `index.html`, so Cloudflare and browsers load the new one.

The page respects reduced motion, and shows the text on its own when scripts or WebGL are off.
