# Interactive mathematics guides

Two illustrated guides to research by [Zhongpai Gao](https://sites.google.com/site/gaozhongpai/home). Each guide starts with a small example and links the calculations to the full paper.

| Guide | Question | Try it |
| --- | --- | --- |
| [Arithmetic Tensor Geometry](https://gaozhongpai.github.io/ATG/) | How does weighting an arithmetic intersection change which zeros of an *L*-function a prime sum can detect? | [Explore the research map](https://gaozhongpai.github.io/ATG/#map) · [Try the demo](https://gaozhongpai.github.io/ATG/#demo) |
| [Tensor Geometry of Shared Representations](https://gaozhongpai.github.io/TensorGeometry/) | How much does a camera lose when two readers must use the same representation? | [Try the camera](https://gaozhongpai.github.io/TensorGeometry/#camera) · [Explore the width boundary](https://gaozhongpai.github.io/TensorGeometry/#width) |

## Arithmetic Tensor Geometry

[![An illustration of the conjectured critical line](ATG/critical-line-card.png)](https://gaozhongpai.github.io/ATG/#map)

Drag the [Grand RH surface](https://gaozhongpai.github.io/ATG/) to rotate it, then choose **View zeros** to see its five marked points in the complex plane. The mesh shows the real part of the model polynomial *P(w) = w(w² + 1)(w² + 4)* with *w = s − ½*, scaled by a positive Gaussian. The points are the roots of this polynomial. They illustrate the critical line without making a claim about zeros of an *L*-function.

Switch to [the quadratic cone](https://gaozhongpai.github.io/ATG/#cone) and watch each marked vector travel along its ray to the section *q₀ = 1*. Choose **Project to circle** to hold the [unit circle](https://gaozhongpai.github.io/ATG/#circle) in view.

Both animations loop through rotation, projection and return. Drag to pause and rotate, or focus the figure and use the arrow keys. Space toggles playback and Home resets the view. Reduced motion starts both figures paused.

[Change the cofactor weight](https://gaozhongpai.github.io/ATG/#demo) to see the predicted growth exponent, or [add eight split-prime coefficients](https://gaozhongpai.github.io/ATG/#signs) and see why the order of operations matters.

The [research map](https://gaozhongpai.github.io/ATG/#map) connects [the unified paper](https://hexagonmath.org/2612.06656) to seven companion papers. The [latest PDF](https://hexagonmath.org/pdf/2612.06656) follows the public Hexagon record. Page links in this guide refer to the [109-page author’s copy](https://gaozhongpai.github.io/ATG/paper-v7.pdf). Select a node to see how each result enters the argument. The numbers [14]–[20] follow the [v7 bibliography](https://gaozhongpai.github.io/ATG/paper-v7.pdf#page=108).

- [Grand RH](https://gaozhongpai.github.io/ATG/#map/grand) includes the level-one Hecke–Maass example and the dihedral example.
- [Unitary Weil](https://gaozhongpai.github.io/ATG/#map/weil) includes the [real quadratic character](https://gaozhongpai.github.io/ATG/#map/hecke) that gives the dihedral form.
- [The conditional implication](https://gaozhongpai.github.io/ATG/#map/induction) uses GL(1) over all number fields and induction of characters.

[Proposition 2.3](https://gaozhongpai.github.io/ATG/paper-v7.pdf#page=7) explains the two weights in the demo. For both forms, [Theorem 4](https://gaozhongpai.github.io/ATG/paper-v7.pdf#page=56) uses odd Hecke coefficients through √X, the prime positions and fixed data to fit one vector for every window length and shift. At length ⌊X³⁄⁴⌋, the ℓ² error in moving averages is O(X<sup>5/12 + o(1)</sup>). [Corollary 19.3](https://gaozhongpai.github.io/ATG/paper-v7.pdf#page=66) gives a smaller common space for all longer windows.

Follow the [CM path](https://gaozhongpai.github.io/ATG/#map/cm) from [two complex multiplication points](https://hexagonmath.org/2612.10537v1) to [Corollary 18.6](https://gaozhongpai.github.io/ATG/paper-v7.pdf#page=62). At level one, a growing table of binary norm sums lets us recover the prime weights with total absolute error O(X<sup>7/16 + o(1)</sup>). The [signed energy bound](https://gaozhongpai.github.io/ATG/#map/energy) for the recovered weights remains open.

[Main results](https://gaozhongpai.github.io/ATG/#results) · [Companion papers and citation](https://gaozhongpai.github.io/ATG/#papers) · [Site files](ATG/)

## Tensor Geometry of Shared Representations

[![A four-state camera with two readers](TensorGeometry/cover.png)](https://gaozhongpai.github.io/TensorGeometry/)

Start with a two-pixel camera. Change its message budget, compare the costs of shared and separate representations, then [rearrange a table of products](https://gaozhongpai.github.io/TensorGeometry/#layout). The [learning curve](https://gaozhongpai.github.io/TensorGeometry/#learning) shows what changes when the reader has to estimate a sign.

The [width diagram](https://gaozhongpai.github.io/TensorGeometry/#width) tracks which assumptions Theorem 10 uses. Compare the rank and geometric proofs, then try the two puzzles in the submitted revision. [Fit any pair of readers](https://gaozhongpai.github.io/TensorGeometry/#conflict), then [balance all three](https://gaozhongpai.github.io/TensorGeometry/#balance) on one table with four channels each. The 3/8 optimum applies to the eight switches in this example. [Results 10A–10G](https://gaozhongpai.github.io/TensorGeometry/#allocation) explain what it costs to balance the losses. In [Theorem 15](https://gaozhongpai.github.io/TensorGeometry/#learning), try 75% to see how two readers value the same clue.

The author’s submitted v2 includes the [main paper](https://gaozhongpai.github.io/TensorGeometry/paper-v2.pdf) with a 16-page argument and proof appendices A–H, plus the [33-page applications supplement](https://gaozhongpai.github.io/TensorGeometry/applications-v2.pdf). Page links open the PDFs hosted here. The paper and supplement are numbered separately. Start with the [proof guide](https://gaozhongpai.github.io/TensorGeometry/paper-v2.pdf#page=2) or [the camera calculation](https://gaozhongpai.github.io/TensorGeometry/applications-v2.pdf#page=2).

[Paper on arXiv](https://arxiv.org/abs/2612.37997) · [References](https://gaozhongpai.github.io/TensorGeometry/#cite) · [Site files](TensorGeometry/)

## Preview and publish

The guides use static HTML, CSS, JavaScript and local fonts. From the repository root, start a local server.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local research map](http://127.0.0.1:8000/ATG/#map) or [the local camera example](http://127.0.0.1:8000/TensorGeometry/#camera). No build step is required.

GitHub Pages serves the root of the `main` branch. Push changes to `main` and check the [Pages deployment](https://github.com/Gaozhongpai/gaozhongpai.github.io/actions). Keep [`TG/`](TG/) as the short redirect to [`TensorGeometry/`](TensorGeometry/).

The two demonstrations use [`ATG/lab.js`](ATG/lab.js) and [`ATG/lab.css`](ATG/lab.css). The map labels and no-script summary live in [`ATG/index.html`](ATG/index.html). [`ATG/map.js`](ATG/map.js) contains the connections, explanations and source links. [`ATG/map.css`](ATG/map.css) controls the desktop and mobile layouts. When changing the paper version, check the bibliography numbers, theorem references and PDF page links together.
