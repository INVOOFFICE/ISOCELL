# Biocell Morocco Website

Premium static website for Biocell Morocco, covering cellulose insulation, airtightness systems, maintenance support, catalogue downloads, and contact lead generation.

## Structure

- `index.html` - main landing page
- `cellulose-insulation.html` - cellulose insulation service page
- `airtightness-systems.html` - commercial airtightness service page
- `maintenance-support.html` - maintenance and support page
- `css/utilities.css` - design tokens, reset, helpers, animation primitives
- `css/components.css` - reusable UI components
- `css/layout.css` - shared site layout, navigation, sections, responsive rules
- `css/pages.css` - page-specific styles extracted from HTML
- `js/main.js` - shared, defensive site behavior
- `images/` and `Showcase/` - visual assets

## Local Preview

Run the existing local server helper:

```bat
start-local.bat
```

Then open:

```text
http://localhost:8000/
```

## Production Notes

- Update canonical URLs in each HTML file if the production domain changes.
- Keep new page-specific CSS in `css/pages.css` and shared patterns in `components.css` or `layout.css`.
- Add new pages to `sitemap.xml`.
- Keep images compressed and prefer explicit `loading`, `decoding`, and `fetchpriority` attributes for important visuals.
