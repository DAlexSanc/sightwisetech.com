# sightwisetech.com

Website of SightwiseTech. Plain HTML, CSS and JavaScript, with no build step: GitHub Pages serves whatever is on `main`.

- English pages are at the top level, Spanish pages in `es/`. A change to one usually needs the same change in the other.
- `css/site.css` styles every page and `js/site.js` runs on every page. Each page with a demonstration also loads its own script, named after it (`js/stereo.js`, `js/swir.js` and so on). The microscope pages share `js/scope.js`, and the lens pages share the list of models in `js/lens-data.js`.
- **After changing a style or a script,** change the letters after `?v=` where the pages link to it, so visitors don't keep the old one.
- `images/scope/` holds the computer-made board and metal part of the microscope pages, and `images/share/` the picture that shows when someone shares a page.
- **Contact form:** paste the address of the form service into `FORM_URL` in `js/site.js`. While it is empty, the form opens the visitor's own mail program.
- **New pages:** link the English and Spanish versions to each other in `<head>`, and add both to `sitemap.xml`.
