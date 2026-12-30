<h1 align="center">Summerline　夏野原</h1>

<p align="center"><em>While you wait for the bus, the&nbsp;wind&nbsp;goes&nbsp;by&nbsp;twice.</em></p>

<p align="center">
  <a href="https://rockiez.github.io/Summerline/?play"><strong>Play in browser</strong></a> &nbsp;·&nbsp;
  <a href="https://github.com/Rockiez/Summerline/releases/latest">Downloads</a> &nbsp;·&nbsp;
  <a href="README.zh-CN.md">简体中文</a>
</p>

<p align="center">
<a href="https://rockiez.github.io/Summerline/?play">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="gallery/summerline.jpg">
    <img src="gallery/preview.webp" alt="A summer bus stop in four glimpses, from the red postbox to the clouds beyond the power lines." width="100%">
  </picture>
</a>
</p>

**Summerline** is a real-time painting of a bus stop on a summer afternoon. Six still cameras share one stretch of road. You can let the whole scene play in your browser or stay in a single view as long as you like.

In the [third view](https://rockiez.github.io/Summerline/?shot=3), a poster wrapped around a utility pole shows a lake. Look just to its right. A dark seed head bends, the grass behind it lifts, and for a moment you can see the distance between them.

## Six views along the road

Choose a frame to open that view. Drag to look around. Scroll or pinch to get closer.

<p align="center">
  <a href="https://rockiez.github.io/Summerline/?shot=1"><img src="gallery/01-meadow.webp" width="49%" alt="A red postbox beside the road as it bends into the grass"></a>
  <a href="https://rockiez.github.io/Summerline/?shot=2"><img src="gallery/02-bench.webp" width="49%" alt="A sun-bleached bench in the shade of the tall grass"></a>
  <br>
  <sub><a href="https://rockiez.github.io/Summerline/?shot=1">01 &nbsp; The bend</a> &nbsp; · &nbsp; <a href="https://rockiez.github.io/Summerline/?shot=2">02 &nbsp; An empty seat</a></sub>
</p>

<p align="center">
  <a href="https://rockiez.github.io/Summerline/?shot=3"><img src="gallery/03-wind.webp" width="49%" alt="Dark seed heads lean across a pale bank of grass beside the road mirror"></a>
  <a href="https://rockiez.github.io/Summerline/?shot=4"><img src="gallery/04-wires.webp" width="49%" alt="A loop of cable curves around a porcelain insulator above the hills"></a>
  <br>
  <sub><a href="https://rockiez.github.io/Summerline/?shot=3">03 &nbsp; The second gust</a> &nbsp; · &nbsp; <a href="https://rockiez.github.io/Summerline/?shot=4">04 &nbsp; Between poles</a></sub>
</p>

<p align="center">
  <a href="https://rockiez.github.io/Summerline/?shot=5"><img src="gallery/05-cloud.webp" width="49%" alt="A stack of summer clouds rises over a grass-lined cart track"></a>
  <a href="https://rockiez.github.io/Summerline/?shot=6"><img src="gallery/06-lamp.webp" width="49%" alt="A lit streetlamp and a handful of wires against a clear blue sky"></a>
  <br>
  <sub><a href="https://rockiez.github.io/Summerline/?shot=5">05 &nbsp; The road back</a> &nbsp; · &nbsp; <a href="https://rockiez.github.io/Summerline/?shot=6">06 &nbsp; Looking up</a></sub>
</p>

Press <kbd>Space</kbd> to pause the cuts. The wind keeps blowing. Press <kbd>P</kbd> to hold the grass still, too. Use <kbd>1</kbd>–<kbd>6</kbd> to change views, <kbd>R</kbd> to go back to the meadow, or <kbd>F</kbd> for full screen. On a phone, tap to reveal the controls.

## Paint and wind

<a href="gallery/Summerline.gpl"><img src="gallery/palette.svg" width="100%" alt="Seven brushstrokes sampled from the sky, cloud shadow, road, sunlit grass, olive grass, shade and postbox"></a>

The last red stroke in this [seven-colour palette](gallery/Summerline.gpl) comes from a patch of sunlight on the lid of the postbox. The deep green next to it comes from the grass in the shade of the bench.

Up close, each long blade is a [curved ribbon](src/field.js). Its root stays put while a [travelling gust](src/summer.mat) pulls at the tip. Farther up the hill, the blades merge into short strokes of olive and straw. On the horizon only a few horizontal marks remain.

The [clouds](src/sky.js) are built up in layers of warm white and blue-grey. The [power lines](src/lines.js) are thin tubes, so a sliver of sun moves around each bend as you turn. Google Filament draws the landscape in WebGL 2.

[Save the offline scene](https://github.com/Rockiez/Summerline/releases/latest/download/Summerline.html) · [Download the silent 1080p film](https://github.com/Rockiez/Summerline/releases/latest/download/Summerline.mp4) · [Run and build locally](STUDIO.md)

---

A visual study after [Galad’s grass rendering demo](https://x.com/im_galad/status/2137999904370802897). The forms, colours and timing were reconstructed by eye. All previews here were captured from this browser scene.

[Code and documentation · MIT](LICENSE) · [Credits and third-party notices](CREDITS.md)
