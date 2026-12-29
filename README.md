# Interactive mathematics guides

Two illustrated guides to research by [Zhongpai Gao](https://sites.google.com/site/gaozhongpai/home). Each guide starts with a small example and links the calculations to the full paper.

| Guide | Question | Try it |
| --- | --- | --- |
| [Arithmetic Tensor Geometry](https://gaozhongpai.github.io/ATG/) | Which weights detect zeros, and how accurately can we recover Hecke data? | [Explore the research map](https://gaozhongpai.github.io/ATG/#map) · [Try the demo](https://gaozhongpai.github.io/ATG/#demo) |
| [Tensor Geometry of Shared Representations](https://gaozhongpai.github.io/TensorGeometry/) | What does sharing cost when one model must read a digit and name its color? | [Try the models](https://gaozhongpai.github.io/TensorGeometry/#digits) · [Explore the theory map](https://gaozhongpai.github.io/TensorGeometry/#map) |

## Arithmetic Tensor Geometry and Arithmetic Intersections

*Spectral Detection and Arithmetic Recovery of Hecke Data* · [Reading copy (v8, 124 pages)](https://gaozhongpai.github.io/ATG/paper-v8.pdf) · [Hexagon record](https://hexagonmath.org/2612.06656)

[![A model surface with five zeros on the critical line](ATG/critical-line-card.png)](https://gaozhongpai.github.io/ATG/#map)

Start with [the quadratic cone](https://gaozhongpai.github.io/ATG/#cone) and watch each marked vector travel along its ray to the section *q₀ = 1*. Choose **Project to circle** to hold the [unit circle](https://gaozhongpai.github.io/ATG/#circle) in view.

Drag the [Grand RH surface](https://gaozhongpai.github.io/ATG/#grand-rh) to rotate it, then choose **View zeros** to see its five marked points in the complex plane. The mesh shows the real part of the model polynomial *P(w) = w(w² + 1)(w² + 4)* with *w = s − ½*, scaled by a positive Gaussian. The points are the roots of this polynomial. They illustrate the critical line without making a claim about zeros of an *L*-function.

Both animations loop through rotation, projection and return. Drag to pause and rotate, or focus the figure and use the arrow keys. Space toggles playback and Home resets the view. Reduced motion starts both figures paused.

[Change the cofactor weight](https://gaozhongpai.github.io/ATG/#demo) to see the predicted growth exponent, or [add eight split-prime coefficients](https://gaozhongpai.github.io/ATG/#signs) and see why the order of operations matters.

The [research map](https://gaozhongpai.github.io/ATG/#map) connects seven companion papers to the unified paper. Follow the [CM path](https://gaozhongpai.github.io/ATG/#map/cm) from two points of complex multiplication to the recovery of prime weights. The guide’s page links refer to the v8 reading copy. [Grand RH](https://gaozhongpai.github.io/ATG/#external) supplies the zero locations used in the sign test.

- [Spectral detection](https://gaozhongpai.github.io/ATG/#demo) starts with two pairs of vectors that intersect once at 17. The full signed Hecke sum with squared cofactors detects the rightmost zero exponent.
- [Arithmetic recovery](https://gaozhongpai.github.io/ATG/#results) distinguishes two errors. At length ⌊X³⁄⁴⌋, Theorem 4 gives ℓ² error ≪ X<sup>5/12 + o(1)</sup> in the moving averages. With an additional table of signed norm sums, Corollary 18.6 gives ℓ² error ≪ X<sup>−1/16 + o(1)</sup> in the level-one prime weights themselves. [Proposition 19.4](https://gaozhongpai.github.io/ATG/#stability) shows why inverting averages can amplify errors.
- [Signed energy](https://gaozhongpai.github.io/ATG/#map/energy) gives a second test. At full window length, eventual negativity of a sum over distinct prime pairs is equivalent to the critical-line assertion for each example. Theorems 5 and 6 give the test and the distance to a nonnegative sum.
- [One change per prime](https://gaozhongpai.github.io/ATG/#profiles) compares separate changes with the same positive factor for both forms. Theorem 7 gives a sharp threshold for changes in every interval at once, using classical prime estimates. Corollary 19.5 uses the joint Sato–Tate law at a fixed cap.
- [Try the joint sign test](https://gaozhongpai.github.io/ATG/#joint). Theorem 8 shows why checking two forms separately can miss a negative direction. In a full window, making every linear combination nonnegative costs more than twice as much in the limit as doing so for one direction.
- [Compare a larger family](https://gaozhongpai.github.io/ATG/#family). Corollary 19.6 gives a limiting cost ratio of √d for shrinking windows. For full windows the ratio grows as a constant times d<sup>3/2</sup>, taking the scale limit first.

The [L-function map](https://gaozhongpai.github.io/ATG/#l-functions) distinguishes the [standard](https://gaozhongpai.github.io/ATG/#l-functions/grand) and [paired](https://gaozhongpai.github.io/ATG/#l-functions/rs) theorems of constantterm/gln, the [unitary Weil consequence](https://gaozhongpai.github.io/ATG/#l-functions/weil), and [Hasse–Weil by cohomological degree](https://gaozhongpai.github.io/ATG/#l-functions/proper).

[Main results](https://gaozhongpai.github.io/ATG/#results) · [Companion papers and citation](https://gaozhongpai.github.io/ATG/#papers) · [Site files](ATG/)

## Tensor Geometry of Shared Representations

[![Two signals pass through a shared representation](TensorGeometry/cover.png)](https://gaozhongpai.github.io/TensorGeometry/)

[Choose a model](https://gaozhongpai.github.io/TensorGeometry/#digits) to make six predictions on three images. Compare its mistakes with the best shared and separate choices to find [the cost of sharing, Γ](https://gaozhongpai.github.io/TensorGeometry/#gamma). [Hide the model names](https://gaozhongpai.github.io/TensorGeometry/#gst) to see how much that comparison depends on pairing the scores correctly.

The [theory map](https://gaozhongpai.github.io/TensorGeometry/#map) connects [TG](TensorGeometry/framework.pdf) and its [applications supplement](TensorGeometry/applications.pdf) to [GST](TensorGeometry/GST.pdf) and [T1–T8](https://gaozhongpai.github.io/TensorGeometry/#papers). The site uses the author's PDFs for page links.

The [104-page GST revision](https://gaozhongpai.github.io/TensorGeometry/GST.pdf) asks which measurements determine Γ. The [illustrated guide](https://gaozhongpai.github.io/TensorGeometry/#gst-guide) starts with three tests on two features. Theorems [17](https://gaozhongpai.github.io/TensorGeometry/GST.pdf#page=30), [18](https://gaozhongpai.github.io/TensorGeometry/GST.pdf#page=31) and [19](https://gaozhongpai.github.io/TensorGeometry/GST.pdf#page=32) cover joint loss moments, reconstruction error and chosen tests. [Appendix E](https://gaozhongpai.github.io/TensorGeometry/GST.pdf#page=86) asks when a single source can explain all the measurements.

Six [interactive experiments](https://gaozhongpai.github.io/TensorGeometry/#experiments) explore other choices.

- [Frame selection](https://gaozhongpai.github.io/TensorGeometry/frames.html) compares two classifiers with and without a shared frame.
- [The one-bit camera](https://gaozhongpai.github.io/TensorGeometry/one-bit.html) lets you design and share a code.
- [Routing](https://gaozhongpai.github.io/TensorGeometry/routing.html) connects the product-table puzzle to the width boundary in Theorem 10.
- [Three readers](https://gaozhongpai.github.io/TensorGeometry/conflict.html) explores pairwise feasibility and the cost of serving everyone.
- [Training](https://gaozhongpai.github.io/TensorGeometry/training.html) links a clue about a sign to Theorem 15 and compares short tests with longer runs.
- [Synthetic video](https://gaozhongpai.github.io/TensorGeometry/prediction.html) measures Γ from pairs of clips and compares three training objectives.

[Paper on arXiv](https://arxiv.org/abs/2612.37997) · [Citations and reading guide](https://gaozhongpai.github.io/TensorGeometry/#cite) · [Site files](TensorGeometry/)

## Preview and publish

The guides use static HTML, CSS, JavaScript and local fonts. From the repository root, start a local server.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local research map](http://127.0.0.1:8000/ATG/#map) or [the local digit and color experiment](http://127.0.0.1:8000/TensorGeometry/#digits). No build step is required.

GitHub Pages serves the root of the `main` branch. Push changes to `main` and check the [Pages deployment](https://github.com/Gaozhongpai/gaozhongpai.github.io/actions). Keep [`TG/`](TG/) as the short redirect to [`TensorGeometry/`](TensorGeometry/).

The two ATG demonstrations use [`ATG/lab.js`](ATG/lab.js) and [`ATG/lab.css`](ATG/lab.css). The map labels and no-script summary live in [`ATG/index.html`](ATG/index.html). [`ATG/map.js`](ATG/map.js) contains the connections, explanations and source links. [`ATG/map.css`](ATG/map.css) controls the desktop and mobile layouts. When changing the paper version, check the bibliography numbers, theorem references and PDF page links together.

The Tensor Geometry home page keeps old section links working, including links with a saved camera code. When moving an experiment, check the fragment redirects in [index.html](TensorGeometry/index.html), the gallery and the paper previews in [papers.js](TensorGeometry/papers.js).
