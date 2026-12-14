The homepage globe uses three NASA Earth Observatory composites, resized to 2048 × 1024 WebP for local delivery.

- [Blue Marble Next Generation, August 2004](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/) supplies land and ocean color in `day.webp`.
- [Black Marble 2016](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/) supplies nighttime lights in `night.webp`.
- [Blue Marble 2002](https://science.nasa.gov/earth/earth-observatory/the-blue-marble-true-color-global-imagery-at-1km-resolution/) supplies `clouds.webp`, from the [cloud mosaic](https://assets.science.nasa.gov/content/dam/science/esd/eo/content-feature/bluemarble/images/cloud_combined_2048.tif) by Reto Stöckli and Robert Simmon, NASA Goddard Space Flight Center.

`poster.webp` is a still frame from the globe shader. The interactive version computes the sunlight direction from UTC using the [U.S. Naval Observatory approximation](https://aa.usno.navy.mil/faq/sun_approx). Cloud cover and city lights come from the composites and remain fixed to the surface.
