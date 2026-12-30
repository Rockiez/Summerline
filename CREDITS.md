# Credits

## Visual reference

[Galad (@im_galad) · Grass rendering study](https://x.com/im_galad/status/2137999904370802897)

Summerline studies the framing, palette, wind and six-shot sequence of Galad’s demonstration. The landscape, geometry, painted sky and wind field were rebuilt for this project by observing the footage. The stop name 夏野原 and the lettering were drawn for this scene. The reference video, original project files and reference frames are not distributed here.

The README cover is a short edit of views 1, 2, 4 and 5. All stills and the silent film in the release come from the browser renderer.

## Software

Summerline's code and documentation retain the [MIT license](LICENSE) of the [parent project](https://github.com/Rockiez/Pashmina), © 2026 Rockiez.

The WebGL runtime is [Google Filament 1.82.0](https://github.com/google/filament/releases/tag/v1.82.0). The files `vendor/filament.js` and `vendor/filament.wasm` are the unmodified binaries from `filament-v1.82.0-web.tgz`. [Apache License 2.0](vendor/LICENSE) and the copyright notices in the runtime are preserved. These include Android Open Source Project notices in JavaScript and the AMD FidelityFX SDK notice in the WebAssembly module.

For the standalone HTML only, [the build script](scripts/build.mjs) adapts Filament's JavaScript startup to supply the WebAssembly bytes from inside the file. Both license texts are included in that file.

[Rolldown](https://github.com/rolldown/rolldown) bundles the JavaScript for offline viewing. [Playwright](https://playwright.dev/python/) drives Chrome for captures, and [FFmpeg](https://ffmpeg.org/) encodes the film.
