# Interactive mathematics guides

Two illustrated guides to research by [Zhongpai Gao](https://sites.google.com/site/gaozhongpai/home). Each guide starts with a small example and links the calculations to the full paper.

| Guide | Question | Try it |
| --- | --- | --- |
| [Arithmetic Tensor Geometry](https://gaozhongpai.github.io/ATG/) | How does weighting an arithmetic intersection change which zeros of an *L*-function a prime sum can detect? | [Explore the research map](https://gaozhongpai.github.io/ATG/#map) · [Compare weights](https://gaozhongpai.github.io/ATG/#framework) |
| [Tensor Geometry of Shared Representations](https://gaozhongpai.github.io/TensorGeometry/) | How much does a camera lose when two readers must use the same representation? | [Try the camera](https://gaozhongpai.github.io/TensorGeometry/#camera) · [Explore the width boundary](https://gaozhongpai.github.io/TensorGeometry/#width) |

## Arithmetic Tensor Geometry

[![Two integer directions on the quadratic cone](ATG/cover.png)](https://gaozhongpai.github.io/ATG/#map)

The [research map](https://gaozhongpai.github.io/ATG/#map) connects [the unified paper](https://hexagonmath.org/2612.06656v4) to six companion papers. Select a node to see which result is used, how it enters the argument and where to read the source. The numbers [12]–[17] follow the v4 bibliography.

- [Grand RH](https://gaozhongpai.github.io/ATG/#map/grand) includes the level-one Hecke–Maass example and the dihedral example.
- [Unitary Weil](https://gaozhongpai.github.io/ATG/#map/weil) includes the [real quadratic character](https://gaozhongpai.github.io/ATG/#map/hecke) that gives the dihedral form.
- [The conditional implication](https://gaozhongpai.github.io/ATG/#map/induction) uses GL(1) over all number fields and induction of characters.

The paper gives critical-line criteria for two test cases. The [signed estimate](https://gaozhongpai.github.io/ATG/#problem) needed to prove either case remains open.

[Main results](https://gaozhongpai.github.io/ATG/#results) · [Companion papers and citation](https://gaozhongpai.github.io/ATG/#papers) · [Site files](ATG/)

## Tensor Geometry of Shared Representations

[![A four-state camera with two readers](TensorGeometry/cover.png)](https://gaozhongpai.github.io/TensorGeometry/)

Start with a two-pixel camera. Change its message budget, compare the costs of shared and separate representations, then [rearrange a table of products](https://gaozhongpai.github.io/TensorGeometry/#layout). The [experiment](https://gaozhongpai.github.io/TensorGeometry/#test) connects this example to learning.

[Paper on arXiv](https://arxiv.org/abs/2612.37997) · [References](https://gaozhongpai.github.io/TensorGeometry/#cite) · [Site files](TensorGeometry/)

## Preview and publish

The guides use static HTML, CSS, JavaScript and local fonts. From the repository root, start a local server.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local research map](http://127.0.0.1:8000/ATG/#map) or [the local camera example](http://127.0.0.1:8000/TensorGeometry/#camera). No build step is required.

GitHub Pages serves the root of the `main` branch. Push changes to `main` and check the [Pages deployment](https://github.com/Gaozhongpai/gaozhongpai.github.io/actions). Keep [`TG/`](TG/) as the short redirect to [`TensorGeometry/`](TensorGeometry/).

The map labels and no-script summary live in [`ATG/index.html`](ATG/index.html). [`ATG/map.js`](ATG/map.js) contains the connections, explanations and source links. [`ATG/map.css`](ATG/map.css) controls the desktop and mobile layouts. When changing the paper version, check the bibliography numbers, theorem references and PDF page links together.
