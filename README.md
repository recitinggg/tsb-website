# The Sandwich Box website

The public website at sandwichbox.co: four pages and their pictures, in `public/`. Netlify is
linked to this repository: whatever is pushed to `main` goes live within a minute or so, and only
the `public/` folder is served (see `netlify.toml`). Netlify builds nothing; the pages in `public/`
are served as they are.

| File | What it is |
| --- | --- |
| `public/index.html` | Home |
| `public/menu.html` | Menu (`/menu`) |
| `public/catering.html` | Catering (`/catering`); its form is sent through Formspree |
| `public/visit.html` | Locations (`/visit`) |
| `public/css/site.css` | The one stylesheet every page uses |
| `public/js/site.js` | The phone menu, "open now", the order button on a phone, the catering form |
| `public/img/` | Pictures and icons |
| `public/sitemap.xml`, `public/robots.txt` | For search engines |
| `build/pages.mjs` | Writes the four pages from the pieces they share |

## Changing the pages

The four pages share their top bar, phone menu and foot, and the menu and the branches are listed
once, so the pages are written by a small script and not edited by hand:

```bash
node build/pages.mjs
```

Change the words, prices, hours or links in `build/pages.mjs`, run it, and commit the pages it
writes together with the change. Styles are edited directly in `public/css/site.css`.

This repository was started from a copy of the live site, as it stood on 1 December 2026. Until
then the site had been edited inside Netlify with no repository behind it.

The ordering app, the staff app and the back office are a separate project (`tsb-backend`, at
app.sandwichbox.co).
