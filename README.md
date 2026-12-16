# Property Hub

[Browse the demo](https://ldaniel2726.github.io/property-hub/properties/) · [View a sample listing](https://ldaniel2726.github.io/property-hub/properties/5/)

Property Hub is a real estate demo built with Astro and Tailwind CSS. It uses sample listings, so you can explore the site without an account or a database.

## Try it out

- Browse homes for sale and rent.
- Set a price range, floor area and minimum bedroom count.
- Sort the results by price, size or number of bedrooms.
- Open a listing to see the property details.

## Run locally

Use Node.js 22 (22.23.4 or newer) and npm to match the GitHub Pages build.

```sh
git clone https://github.com/ldaniel2726/property-hub.git
cd property-hub
npm ci
npm run dev
```

Open [localhost:4321/property-hub/](http://localhost:4321/property-hub/) if Astro uses its default port.

## How it works

The [sample data](src/data/db.json) feeds the [listings page](src/pages/properties/index.astro) and [individual property pages](src/pages/properties/%5Bid%5D.astro). To experiment with the listings, edit the JSON file and run the site locally.

Run `npm run build` to generate the static site and `npm run preview` to check the build. A [GitHub Actions workflow](.github/workflows/deploy.yml) deploys the site to GitHub Pages on pushes to `main`.
