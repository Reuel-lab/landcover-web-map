# Land Cover Change Explorer

An interactive web map, built with Leaflet, for exploring the results of my [land cover change detection project](https://github.com/Reuel-lab/landcover-change-detection). It shows two classified dates, the change between them, and the 500 validation points used in the 2024 accuracy assessment, each with its mapped and reference class.

**Live map:** https://Reuel-lab.github.io/landcover-web-map/

**The data are simulated.** The study area is a 3 km by 3 km landscape generated in code, so the map uses a local metre grid rather than real coordinates and shows no real place.

![Screenshot of the map](docs/screenshot.png)

## What it does

- Switches the background between a simulated true-colour image and the 2018 and 2024 land cover maps.
- Overlays the 2018–2024 change layer (water loss, forest loss, new built-up land and other change), with an opacity slider.
- Shows the validation points in green where the map matched the reference class and in red where it did not. Clicking a point shows both classes.
- Reads the accuracy figures and class areas from `data/stats.json`, so the panel updates whenever the analysis is rerun.
- Adds a metre scale bar and a cursor position readout for the local grid, and stacks the panel under the map on phones.

## How it is built

The page is plain HTML, CSS and JavaScript with no build step. Leaflet 1.9.4 is included in `vendor/leaflet` so the map works offline and does not depend on a CDN. Because the study area has no geographic coordinates, the map uses `L.CRS.Simple`, where one map unit is one 10 m pixel. The layers are PNG image overlays exported by the analysis project, and the validation points are GeoJSON in the same pixel units.

| File | Purpose |
| --- | --- |
| `index.html` | Page layout and controls |
| `js/app.js` | Map set-up, layers, legend, results panel, scale bar |
| `css/style.css` | Layout, light and dark themes, phone layout |
| `data/` | Layers, validation points and statistics from the analysis |
| `scripts/update_layers.py` | Copies fresh layers from the analysis repository |

## Run it locally

```bash
python -m http.server 8000
# then open http://localhost:8000
```

To refresh the layers after rerunning the analysis:

```bash
python scripts/update_layers.py ../landcover-change-detection
```

## Publish on GitHub Pages

In the repository, open Settings, then Pages, and set the source to the `main` branch and the root folder. The map is then served at `https://Reuel-lab.github.io/landcover-web-map/`.

## Licences

The code is under the MIT licence. Leaflet is under its own BSD 2-Clause licence, included in `vendor/leaflet/LICENSE`.
