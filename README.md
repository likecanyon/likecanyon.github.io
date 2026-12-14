# Ziqi Gao's homepage

The `site/` directory is the complete website for [gaozq.tech](https://gaozq.tech/). It uses plain HTML, CSS, and browser JavaScript. There are no build steps or package installs.

## Preview

From the repository root, run these commands with Python 3.

```sh
python tools/check_site.py
python -m http.server 1313 --bind 127.0.0.1 --directory site
```

Open [the homepage](http://127.0.0.1:1313/) or [Papers](http://127.0.0.1:1313/#papers). Refresh the browser after edits. Press Ctrl+C to stop the server. Serve the folder over HTTP because the site uses root-relative paths.

## Edit

- Update the profile, research text, and featured paper cards in `site/index.html`.
- Edit each section's `index.html` in `site/education/`, `site/experience/`, `site/projects/`, `site/publications/`, or `site/patents/`.
- Keep each project or paper in its own directory alongside its media. Keep existing directory names and letter case. Printed CVs link directly to these directories.
- For a new paper, add its detail page, figure, preview, and `cite.bib`. Add its card to the homepage, publication archive, and matching `publication_types/` list. Add the page to `site/sitemap.xml`.
- All pages share `site/assets/site.css` and `site/assets/site.js`. The navigation and footer are ordinary HTML on each page. The globe uses `earth.css` and `earth.js` on the homepage only. See [imagery credits](site/media/earth/README.md).
- The CV stays outside the public site. The link checker verifies the destinations printed in the CV and catches case mismatches.

## Publish

GitHub Actions checks links on pull requests and publishes only `site/` on pushes to the existing `hugo` branch. The branch name is retained for deployment continuity. The custom domain stays configured in GitHub Pages. Netlify can serve the same directory.
