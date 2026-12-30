# Inside Summerline

[English](README.md) · [简体中文](README.zh-CN.md) · [Open the scene](https://rockiez.github.io/Summerline/?play)

## View a local copy

The [release](https://github.com/Rockiez/Summerline/releases/latest) includes a single HTML file. Save it and open it in a WebGL 2 browser. It contains the runtime, scene and compiled material. No server is needed for that file.

To work on the source, serve the project root on localhost. The source version uses modules and fetches the material over HTTP.

```sh
python -m http.server 8080 --bind 127.0.0.1
```

Open [the meadow](http://127.0.0.1:8080/), [start the film](http://127.0.0.1:8080/?play), or [stay with the grass](http://127.0.0.1:8080/?shot=3). The source runs as checked out, including on GitHub Pages. Landscape orientation gives the full composition.

## The six cameras

The eye, target, field of view and cut frames live in [main.js](src/main.js). A selected camera holds the view while the wind continues.

| View | First frame at 30 fps | Detail |
| --- | ---: | --- |
| [01](https://rockiez.github.io/Summerline/?shot=1) | 0 | From the postbox to the far ridge, individual leaves give way to horizontal strokes. |
| [02](https://rockiez.github.io/Summerline/?shot=2) | 116 | Look for the lettering on the sign and the shadow of the seat. |
| [03](https://rockiez.github.io/Summerline/?shot=3) | 208 | The fine seed heads lag behind the shorter grass at their feet. |
| [04](https://rockiez.github.io/Summerline/?shot=4) | 335 | The long spans and the little loops at the insulators catch different highlights. |
| [05](https://rockiez.github.io/Summerline/?shot=5) | 426 | The road turns into a gap between towers of cloud. |
| [06](https://rockiez.github.io/Summerline/?shot=6) | 518 | Look up past the transformer and the lit glass of the streetlamp. |

Use the arrow keys or numbers 1–6 to choose a camera. Space starts or pauses the sequence. P freezes the wind independently. Drag to turn, scroll or pinch to zoom, and double-click to reset the current view. R returns to the first camera, H shows or hides controls, and F toggles full screen.

## Paint and motion

The [seven-colour palette](gallery/Summerline.gpl) is a plain-text GIMP Palette file. The colours were sampled from the rendered sky in view 05, the cloud shadow in view 03, and the road, grass, bench shadow and postbox in view 01. The [paint swatches](gallery/palette.svg) use these same colours.

- [field.js](src/field.js) grows the meadow from seeded clumps, low overlapping strokes and curved ribbons. [summer.mat](src/summer.mat) moves the tips in a travelling wind field and softens distant colours.
- [lines.js](src/lines.js), [stop.js](src/stop.js) and [geometry.js](src/geometry.js) build the poles, road mirror, lamp, postbox and bus stop in metres.
- [sky.js](src/sky.js) lays down a continuous cloud panorama with separate layers for shade and light. [poster.js](src/poster.js) paints a miniature landscape for the pole.
- [render.js](src/render.js) uploads geometry and textures to Filament. [brush.js](src/brush.js) breaks up leaf edges in the final WebGL pass.

## Build an offline edition

Use Node 24 and npm. Run these commands in the project root.

```sh
npm ci
npm run build
```

The result is `dist/Summerline.html`. Rebuild after editing a script or the HTML. If you edit the material, first use the [Filament 1.82.0 tools](https://github.com/google/filament/releases/tag/v1.82.0) for your platform.

```sh
matc -p mobile -a opengl -o src/summer.filamat src/summer.mat
npm run build
```

## Check and record

The offline tests use Python 3, Playwright and an installed Google Chrome with WebGL 2. Recording the film also requires FFmpeg with libx264 on the executable path.

```sh
python -m pip install playwright
python scripts/verify.py
python scripts/capture.py --film
```

The capture script steps the scene at 30 fps, verifies the six cuts including the first frame, and saves six stills and a silent 1920 × 1080 film to `dist/`. Run without `--film` for stills only. A skipped GPU frame is retried at the same animation time. The encoder converts full-range JPEG captures to limited-range BT.709 video so pale clouds retain their shading.
