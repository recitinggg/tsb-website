# The Sandwich Box website

The public website at sandwichbox.co: four plain pages and their pictures, in `public/`. There
is nothing to build. Netlify is linked to this repository: whatever is pushed to `main` goes live
within a minute or so, and only the `public/` folder is served (see `netlify.toml`).

| File | Page |
| --- | --- |
| `public/index.html` | Home |
| `public/menu.html` | Menu (`/menu`) |
| `public/catering.html` | Catering (`/catering`); its form is sent through Formspree |
| `public/visit.html` | Visit us (`/visit`) |
| `public/img/` | Pictures and icons |
| `public/sitemap.xml`, `public/robots.txt` | For search engines |

This repository was started from a copy of the live site, as it stood on 1 December 2026. Until
then the site had been edited inside Netlify with no repository behind it.

The ordering app, the staff app and the back office are a separate project (`tsb-backend`, at
app.sandwichbox.co).
