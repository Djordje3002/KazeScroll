<p align="center">
  <img src="mark.svg" alt="Kaze wave crest" width="66">
</p>

<h1 align="center">Kaze · 風</h1>

<p align="center">
  Follow a red-crowned crane through four seasons in Japan. Scroll backward to draw the ink across the paper in reverse.
</p>

<p align="center">
  <a href="https://djordje3002.github.io/KazeScroll/"><strong>Begin the journey ↗</strong></a>
  &nbsp; · &nbsp; <a href="#controls">Controls</a>
  &nbsp; · &nbsp; <a href="#run-locally">Run locally</a>
</p>

[![Mount Fuji above a fishing boat in the dawn landscape](art/dawn.webp)](https://djordje3002.github.io/KazeScroll/)

## Catch the change of season

Scroll slowly from dawn into spring. Stop when the cherry trees reach the lake, then scroll back. The edge of the ink follows the same path in both directions because [the renderer](print.js) reuses a seeded pattern.

These diagrams show the transition mask from [print.js](print.js) at three scroll positions. Red shows where spring has replaced the dawn painting. Watch the narrow streaks near the edge. They come from a second layer of noise stretched along the paper.

| 35% · First marks | 48% · Across the water | 60% · Sky clearing |
| :---: | :---: | :---: |
| ![The spring layer enters from the lower right](docs/ink-35.png) | ![Ink spreads across the centre in horizontal streaks](docs/ink-48.png) | ![Only the upper left still shows the first painting](docs/ink-60.png) |

## Four seasons

<table>
<tr>
<td width="50%" valign="top">
<img src="art/spring.webp" alt="A red umbrella on a footbridge framed by cherry blossoms">
<br><br><b>01　春　Spring</b><br>
Tap the blossoms to scatter a handful of petals. Move the pointer through the falling flowers.
</td>
<td width="50%" valign="top">
<img src="art/summer.webp" alt="A wooden sailboat crossing a turquoise swell">
<br><br><b>02　夏　Summer</b><br>
Call the rain as the boat climbs a wave. Clear the sky to see the bright water again.
</td>
</tr>
<tr>
<td width="50%" valign="top">
<img src="art/autumn.webp" alt="A pagoda in a valley of red maples">
<br><br><b>03　秋　Autumn</b><br>
Stir the maples. Each tap sends a fresh gust of red and gold leaves through the valley.
</td>
<td width="50%" valign="top">
<img src="art/winter.webp" alt="A red torii gate reflected in a snowy lake at night">
<br><br><b>04　冬　Winter</b><br>
Release a lantern from the water. Tap in different places to send a trail of lights into the snow.
</td>
</tr>
</table>

## The last flight

<img align="right" src="art/crane.webp" width="27%" alt="Red-crowned crane in flight">

Press **End** to go straight to winter. Tap the lake in several places to release lanterns, then press **Home** to return to the rising sun.

The crane has its own flight path. On a wide screen it passes across the upper half of each print. On a phone, it flies lower to leave room for the story above the landscape.

<br clear="right">

## Controls

| Input | Action |
| --- | --- |
| Scroll or swipe | Move through the story in either direction |
| Arrow keys, Page Up, Page Down | Go one chapter at a time |
| Home / End | Jump to the first or last scene |
| Chapters or the progress dots | Choose a scene directly |
| Sound | Turn the ambient wind on or off |
| Chapters → Reduce motion | Switch to still plates and direct navigation |

The initial motion setting follows the device preference. Sound starts only on request.

## How it works

The artwork consists of five original AI-generated landscapes and a transparent crane, inspired by Japanese woodblock prints. The sky, sun, paper texture, weather, flock and lanterns are composed in the browser. Portrait screens use a separate flight path and crop so the text sits above the scenery.

- [print.js](print.js) caches the paintings and sweeps a seeded ink mask across adjacent scenes. The same scroll position produces the same reveal in both directions.
- [wind.js](wind.js) positions the crane between two canvas layers. Each particle has a speed and depth, and gusts from the pointer decay with time.
- [story.js](story.js) synchronizes native scrolling, chapter controls, motion preferences and filtered wind noise.
- [index.html](index.html) and [style.css](style.css) hold the story, interactive controls and layouts.

## Run locally

The published site uses HTML, CSS, Canvas 2D and Web Audio. It has no runtime dependencies, external fonts or build step.

```sh
git clone https://github.com/Djordje3002/KazeScroll.git
cd KazeScroll
python3 -m http.server 8050
```

Open [localhost:8050](http://localhost:8050/) or open `index.html` directly in a modern browser with WebP support.

### Browser checks

With the local server running and Google Chrome installed, run these commands in a second terminal from the same directory.

```sh
npm install --no-save --ignore-scripts playwright-core@1.55.0
node tests/check.mjs
```

The [browser check](https://github.com/Djordje3002/KazeScroll/actions/workflows/check.yml) visits every chapter at three viewport sizes and saves preview images. The deployed site is served from the root of the `gh-pages` branch. To publish an approved revision of `main`, run `git push origin main:gh-pages`.

[Begin the journey ↗](https://djordje3002.github.io/KazeScroll/) · [More interactive projects](https://github.com/Djordje3002#03--creative-development--3d)
