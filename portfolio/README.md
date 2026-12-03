# Reda Ghafla — Portfolio

A static, single-page portfolio: plain HTML, CSS and a small JavaScript file. It needs no build step and has no dependencies, and all fonts are self-hosted, so it makes no third-party requests.

## Preview locally

```bash
cd portfolio
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Update your links

Edit `js/config.js`:

```js
window.PORTFOLIO_CONFIG = {
  email: "you@example.com",
  linkedin: "https://www.linkedin.com/in/your-profile/",
  cvUrl: "assets/cv/Reda-Ghafla-CV.pdf"
};
```

Any value left as `""` shows a clearly labelled "coming soon" or "on request" state, never a broken link. For the CV, put the PDF in `assets/cv/` first.

## Structure

```
portfolio/
├── index.html              all content (SEO-friendly, readable without JS)
├── css/styles.css          design system + responsive layout
├── js/config.js            email / LinkedIn / CV settings
├── js/main.js              nav, galleries, lightbox, reveal animations
└── assets/
    ├── fonts/              Inter, Instrument Serif, JetBrains Mono (woff2)
    ├── img/projects/       charts exported from the project notebooks
    ├── img/og-image.png    social share preview
    └── cv/                 place your CV PDF here
```

## Content sources

All project text, numbers and charts come from these notebooks:

- [Maxwell-Boltzman-Distribution](https://github.com/ghaflareda-ds/Maxwell-Boltzman-Distribution): `Maxwell Boltzman Distribution.ipynb`
- [gold_forecast_yahoo_finance](https://github.com/ghaflareda-ds/gold_forecast_yahoo_finance): `Gold Forecast.ipynb`, `README.md`
- [Energy-data](https://github.com/ghaflareda-ds/Energy-data): `Energy_data.ipynb` (in progress)

When a project changes, for example when modelling is added to Energy-data, update its card in `index.html` and re-export the charts to `assets/img/projects/` as `.webp`.

## Deploy

Any static host works: GitHub Pages, Netlify, Vercel or Cloudflare Pages. Publish the `portfolio/` folder as the site root. Once you have a final URL, you can make the `og:image` path in `index.html` absolute, which gives the most reliable link previews.
