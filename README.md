# MathArtPlay — LEGO Pattern Lab

## Overview

A browser-based mathematical construction lab for exploring Islamic geometric patterns made from LEGO-style single-stud pivot links. The app visualizes ideal centerline geometry, approximates link lengths using integer stud spans, assigns incident links to distinct build levels, and estimates how free joints might move to accommodate rounded lengths.

It is a static application, not a mechanical LEGO CAD or physics simulator. **A mathematical fit is not certification that a physical build will fit, be rigid, or use legal connections.**

### Website

The public site is the same static lab, published from this repository with GitHub Pages:

https://reben80.github.io/IGP-Lego-/

GitHub Pages serves the repository root. The root `index.html` loads the canonical files in `dist/`. After editing `dist/index.html`, regenerate that root page with `python3 scripts/build-standalone.py`. Confirm the Pages URL after each publication; do not treat a local open as proof that the live site is up.

### Quick start

No dependencies, accounts, API keys, build tools, or internet connection are required.

1. Unzip the project if you received it as an archive.
2. Double-click `index.html` or `dist/index.html` to run it in a modern browser (Chrome, Safari, Firefox, or Edge).
3. Alternatively, open `build/MathArtPlay LEGO Pattern Lab.html`, a fully self-contained version of the same app.
4. To modify it, open the project folder in your editor and edit the files in `dist/`. Refresh the browser to see changes.

Optional local server for development, if your environment permits loopback networking:

```sh
python3 -m http.server 8000 --directory dist
```

Then open http://localhost:8000. Direct file opening is sufficient and avoids server restrictions.

## What you can test

- **Eight-pointed star:** one star, 2×2 or 3×3 field; 16 equal edges per star. Default link span: 5 studs (1×6 plate).
- **Alhambra maple leaf:** one repeat, 2×2 or 3×3 repeats; axis-aligned and 45° diagonal edges. Default unit: 5 studs.
- **Star of Qila-i-Kuhna (Delhi):** one hexagonal tile or seven-tile rosette, with four edge-length factors. Default unit: 7 studs.
- **Other geometry:** regular triangles, squares, pentagons, hexagons, octagons, dodecagons, and a 12-point rosette.
- **Draw your own:** click the grid to add links between two points, snap to half-unit increments, and connect to existing nodes. Undo or clear the drawing. Custom drawings are in-memory only; refreshing the page clears them.

### Suggested workflow

1. Choose a pattern and repeat count.
2. Set the scale in studs and a visual length-error threshold in millimeters. This is a user-defined test threshold, **not a LEGO manufacturing tolerance**.
3. Click a link or a joint to inspect its details. The inspector also provides a link selector and an override to try a different stud span.
4. Use the Plates, Geometry, and Layers modes. A selected build level shows that level in color, earlier levels in gray, and hides later levels. The Layers view is an illustrative exploded view, not a 3D collision model.
5. Choose "Color by error" to spot links with length mismatches.
6. Click **Relax joints** to run the free-joint numerical fit; compare the maximum current residual against the fixed-ideal error and maximum joint shift. Restore the ideal layout to reset the fit.
7. Export a CSV of link quantities, candidate part IDs, assigned levels, chosen spans, and errors. Export an SVG centerline template with physical dimensions in millimeters and a scale-check bar. Print at 100% scale (not "fit to page").
8. Physically test a small sample before buying or building the complete field. Composite links are approximated lengths, not designed LEGO assemblies.

## Project structure

```text
lego-pattern-lab/
├── index.html                    # GitHub Pages entry; loads the files in dist/
├── .nojekyll                     # Tell GitHub Pages to publish the static files as-is
├── README.md                     # This documentation and handoff
├── AGENTS.md                     # Development and mathematical validation contract
├── dist/                         # Canonical source + static web entry point
│   ├── index.html                # Semantic application layout and controls
│   ├── style.css                 # Responsive workspace and plate visualization styling
│   ├── delhi-data.js             # 48 exact normalized vertices + 72 original tile edges
│   └── app.js                    # Graph generators, assembly analysis, solver, UI, exports
├── scripts/
│   └── build-standalone.py        # Inline CSS/JS and refresh the Pages entry page
├── tests/
│   └── geometry.test.cjs          # Dependency-free numerical regression tests (Node.js)
└── build/
    └── MathArtPlay LEGO Pattern Lab.html  # One-file offline version
```

The original working folder may additionally include `.openai/hosting.json` and `.git/`. These contain local Site/repository identity or metadata, not application functionality, and are deliberately omitted from the portable source archive. Do not copy them to a different deployment or include credentials in a handoff.

## Implementation details

### Geometry and graph model

The geometry is represented by a graph `g` with normalized two-dimensional `nodes` and `edges`. Each edge stores endpoint indices `a`, `b`, normalized length factor `f`, assigned layer `l`, and preferred layer `preferred`.

`addNode()` deduplicates coincident coordinates to a precision of 1e-6 normalized units; `addEdge()` merges repeated undirected edges along unit boundaries. `makeStar()`, `makeMaple()`, `makeDelhi()`, and `makeOther()` create the pattern graphs. Custom drawings use the same representation.

The eight-pointed star is the outline of the union of two equal squares rotated 45° relative to each other. For an edge length of 1, set `a = 1/(2 - sqrt(2))`, `t = (sqrt(2) - 1)*a`, and `r = sqrt(2)*a`; the first quadrant uses vertices `(r,0)`, `(a,t)`, `(a,a)`, `(t,a)`, then repeats by 90° rotations. Its opposite-tip distance is `2r` times the chosen scale.

The maple leaf uses the 6×6 square-grid layout and 40 edges transcribed from the original assembly diagram, including the original four proposed edge layers. The Delhi tile was reconstructed from the color-coded assembly diagrams in **LEGO Islamic Patterns.pdf**. Its vertices were snapped to analytically derived, symmetric coordinates, and all edge lengths were checked against the exact four prescribed factors: `1`, `sqrt(3) - 1`, `1/sqrt(3)`, and `1 - 1/sqrt(3)`. The 72-edge tile has 48 unique joints. The repeated rosette is assembled by translating the hexagon centers and deduplicating shared borders.

At the default scales, regression tests confirm:

| Pattern | Outline links | Maximum fixed-joint length error |
|---|---:|---:|
| One eight-pointed star | 16 | 0.000 mm |
| 2×2 eight-pointed stars | 64 | 0.000 mm |
| 3×3 eight-pointed stars | 144 | 0.000 mm |
| One maple repeat | 40 | 0.569 mm |
| 2×2 maple repeats | 144 | 0.569 mm |
| One Delhi tile | 72 | 0.995 mm |
| Seven-tile Delhi rosette | 468 | 0.995 mm |

### Length calculations

- One stud pitch is 8 mm.
- A standard `1×n` plate has `n - 1` stud-center intervals.
- The ideal span of edge `e` is `e.f × scale` studs.
- `closestSpan()` chooses a nearest positive integer span when composite links are allowed. Otherwise it chooses a nearest span from the app's limited catalog of common single-plate sizes.
- Signed fixed-joint length error is `(chosen span - ideal span) × 8 mm`. Negative is too short; positive is too long.
- The app does not check live stock, exact part dimensions, other connector types, or color availability. The internal `PLATES` map is a candidate catalog, not an exhaustive list of real parts.

At the default maple scale of 5, a diagonal is `5 sqrt(2) = 7.071...` studs; using a 7-stud span gives approximately -0.569 mm. At the Delhi scale of 7, the four ideal spans are approximately 7.000, 5.124, 4.041, and 2.959 studs. The 1×5 plate (design 78329, four stud-center intervals) replaces the old two-overlapping-1×3 idea. The original seven-tile quantity of 552 physical outline plates was therefore revised to 468 links/plates at the specified scale.

### Layering

`assignLayers()` treats assembly height as an edge-coloring problem. The original single-tile layer choices are preserved if they have no same-joint conflicts. Repeated patterns or custom graphs with conflicts receive new assignments using a bounded saturation-based backtracking search, then a greedy fallback if necessary. The code can assign more than four layers rather than imply that every graph is four-edge-colorable.

`analyzeLayers()` calculates maximum joint degree, shared-joint same-level conflicts, estimated internal missing plate levels, and the total number of assigned levels. Internal spacer gaps exclude supports below the lowest plate, free-end supports, and extra physical spacers for clearance. Counts can therefore differ from the example build guide.

### Free-joint numerical fit

`solveGraph()` iteratively projects free pairs of endpoints toward their selected stud spans. A weak attraction to ideal positions operates during the earlier iterations. The calculation assumes free pivots, no fixed baseplate constraints, no solid-body collision forces, no material deformation, and no physical joint friction. It preserves near-ideal placement where possible but does not optimize rigidity or guarantee a global optimum. The fit is heuristic and can move or distort unbraced linkages even if residuals become small.

`countCrossings()` detects strict centerline crossings between non-adjacent edges on the same assigned layer. It does **not** detect collinear overlaps, plate-width collisions, neighboring studs, stud clutch, vertical clearances, or legal connection angles. A result of "None" only means no detected strict line crossings in that view.

### Rendering and data

The interface uses SVG for mathematical centerlines, schematic plate bodies, studs, and joint markers. Parts can be inspected by clicking in the drawing. The app runs entirely in the browser with no network requests or persistence. Any geometry, tolerance, or overrides are local session state. CSV and SVG export use client-side Blob downloads.

## Editing and validation

Run the regression suite from the project folder with Node.js (version 18+ recommended; no npm packages needed):

```sh
node tests/geometry.test.cjs
```

Run a syntax check:

```sh
node --check dist/app.js
```

Regenerate the standalone version and the GitHub Pages entry page after modifying the source:

```sh
python3 scripts/build-standalone.py
```

The standalone build inlines `style.css`, `delhi-data.js`, and `app.js` into `build/MathArtPlay LEGO Pattern Lab.html`; it keeps the same runtime logic. The same script also writes the repository-root `index.html` so GitHub Pages can load `dist/`. Python 3 is needed only for regeneration, not for running the app.

### Recommended next improvements

1. Add proper collision and clearance checks using oriented plate rectangles at each level and modeled stud/cavity geometry. Keep geometric and physical validation distinct.
2. Add explicit pinned joints and a fixed-baseplate mode, plus user-defined constraints and draggable joints.
3. Export a detailed assembly bill of materials with physical composite link schemes, spacer supports, and verified element colors/availability.
4. Save and reopen a custom-pattern JSON file; add SVG import with careful segment splitting and node tolerance.
5. Add drag/pan, multiple selections, edit/delete links, support for arbitrary angles and custom lengths, and side-by-side comparisons of scale choices.
6. Add 3D export to a real brick CAD format (e.g., LDraw) or integrate a verified part catalog. Confirm against a physical build, especially multi-way joints.

## Deployment status

This version was opened and checked in Chrome locally and on the public GitHub Pages site at https://reben80.github.io/IGP-Lego-/. The live page loaded the eight-pointed star and switched to the maple leaf with the documented default counts. Numerical regression checks in the original handoff reproduce the reference counts and length errors. The complete static source remains portable and can be hosted at any static web host. For local testing, simply open the HTML file.

## Reference / provenance

- Original design concept and assembly illustrations: *LEGO Islamic Patterns.pdf*, Dr. Rebin Muhammad / MathArtPlay.
- Revised construction notes: *LEGO Islamic Patterns - Revised Build Guide.pdf* (the separate guide; not required at runtime).
- Catalog reference for 1×5 design 78329: https://www.bricklink.com/v2/catalog/catalogitem.page?P=78329
- Catalog colors reference: https://www.bricklink.com/v3/catalog/item/color_images.page?itemNo=78329&itemType=P

The interactive lab is published on GitHub Pages for this repository at the owner’s request. The original design PDFs remain separate reference material and are not included in the site.
