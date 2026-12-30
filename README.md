# sightwisetech.com

Website of SightwiseTech. Plain HTML, CSS and JavaScript, with no build step: GitHub Pages serves whatever is on `main`.

- English pages are at the top level, Spanish pages in `es/`. A change to one usually needs the same change in the other.
- `css/site.css` styles every page. `js/site.js` runs on every page, `js/run.js` on the INSPECTR page and `js/lens.js` on the Computar page, with the list of lens models at the top.
- **Contact form:** paste the address of the form service into `FORM_URL` in `js/site.js`. While it is empty, the form opens the visitor's own mail program.
- **New pages:** link the English and Spanish versions to each other in `<head>`, and add both to `sitemap.xml`.
