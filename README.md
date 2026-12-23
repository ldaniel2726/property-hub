# Property Hub

[Explore the live demo](https://ldaniel2726.github.io/property-hub/) · [Browse homes](https://ldaniel2726.github.io/property-hub/properties/) · [Open a sample search](https://ldaniel2726.github.io/property-hub/search/?mode=Rent&has-Gym=1)

A real estate demo built with Astro and Tailwind CSS. Explore ten fictional homes, narrow the list and compare favorites without signing in.

[![Property Hub search and featured homes](docs/home.png)](https://ldaniel2726.github.io/property-hub/)

## Try it out

- Search by name, location or type. Combine price, area, bedroom, bathroom and amenity filters. Copy the results URL to share a search.
- Open a listing for a larger photo, amenities and similar homes in the same market. Purchase prices and monthly rents are in USD.
- Use the heart on two or more listings and open **Saved** to compare them side by side. Favorites stay in local storage on the current browser and device. A shared search URL excludes the saved IDs.
- Preview a message on a listing and copy the draft. The static demo does not transmit or persist contact details.

## Run locally

Use Node.js 22.23.4 or newer and npm.

```sh
git clone https://github.com/ldaniel2726/property-hub.git
cd property-hub
npm ci
npm run dev
```

Open [localhost:4321/property-hub/](http://localhost:4321/property-hub/) if Astro uses its default port.

## Build and test

```sh
npm run build
npm test
npx playwright install chromium
npm run test:browser
```

The Node tests check catalog behavior and generated HTML. Playwright loads the production files from the local build and tests mobile layouts, navigation, filters, saved homes and draft previews. Set `CHROME_CHANNEL=chrome` to use an installed Chrome browser. Set `HUB_URL` to a deployed URL ending in `/property-hub/` for a live smoke test.

The [GitHub Actions workflow](.github/workflows/deploy.yml) checks pull requests and publishes successful builds from main to GitHub Pages.

## Content

Edit the [sample catalog](src/data/db.json) to change listings. The [shared catalog](src/components/Catalog.astro) powers the property and search pages. Astro generates [individual listing pages](src/pages/properties/%5Bid%5D.astro) at build time.

The [photo credits](PHOTOS.md) link to the illustrative Unsplash images. No listing represents an actual offer.

The area map is rendered from US Atlas states-albers-10m with d3-geo. See [the map license](public/us-atlas-license.txt). Markers indicate approximate areas for fictional listings.
From Saved homes, filter your shortlist and choose Compare homes, then Copy comparison link. The link opens those homes in a comparison dialog without importing them into the recipient's saved list.
