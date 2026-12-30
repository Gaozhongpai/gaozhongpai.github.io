/* English copy for the same eleven scenes. Cue times are relative to each scene. */
const storyEN = [
 {tab:'Prelude', en:'The Langlands Program', title:'From primes<br>to quantum fields',
  text:'What connects the points on an elliptic curve to electricity and magnetism in quantum field theory? Start with an eigenvalue.',
  cues:[
   [0,'We’ll follow one idea from the world of prime numbers to quantum fields.'],
   [6,'Over the complex numbers, the points of an elliptic curve form a torus.'],
   [13,'Now try the same equation in a world with just five numbers.']
  ],
  note:'Finding your way around', detail:[
   ['Why a torus?', 'Write E(ℂ) for the complex points of our elliptic curve. Tile the complex plane by translating a parallelogram along a lattice Λ. Identify points that differ by a translation from one tile to another. This glues opposite sides together and gives a torus. The blue and red loops go around it in two independent directions.'],
   ['One equation, two settings', 'The torus shows the shape of the complex solutions. If we do arithmetic modulo a prime, the same equation has a finite set of solutions. We’ll find them by testing coordinates on a new grid.'],
   ['What to watch for', 'If Av = λv for a nonzero vector v, the matrix A acts on that vector by a single number. In number theory a Hecke operator can act on a function in just this way. What takes the place of λ in geometry?']
  ]},
 {tab:'Points', en:'Counting Points', title:'How many points<br>on this curve?',
  text:'Use remainders modulo a prime <i>p</i> for both coordinates. Each blue dot solves the equation. One more point lies at infinity.',
  cues:[
   [0,'Modulo five, the remainders run from zero to four. Each dot is a pair of coordinates.'],
   [7,'Pick a column. Each blue dot marks a value of y that makes the equation true.'],
   [14,'Seven solutions on the grid plus the point at infinity give eight points in all.'],
   [21,'Five plus one minus eight is negative two. This difference is the Frobenius trace.'],
   [28,'A function gives the same number.']
  ],
  note:'Try the count by hand', detail:[
   ['Why add a point?', 'Completing the curve in the projective plane adds one point at infinity, [0∶1∶0]. If the grid shows b solutions, the total is N = b + 1.'],
   ['Where Frobenius enters', 'The Frobenius map raises each coordinate to the power p. Even if we allow solutions in larger finite fields, the points fixed by this map are exactly the ones defined over 𝔽ₚ. At a good prime p, where the curve stays smooth, the Frobenius trace is aₚ = p + 1 − N = p − b.'],
   ['Can one trace identify a curve?', 'Try y² = x³ + x + 17 from the Quanta film, then curve 11.a2. Modulo 31 the dots move, yet both grids show 24 solutions, giving a trace of 7. Switch to 5. Curve 11.a2 gives 1 and the Quanta curve gives 2.']
  ]},
 {tab:'Reciprocity', en:'Reciprocity', title:'One number,<br>two viewpoints',
  text:'A modular form is a function with special symmetries. Split it into waves. The coefficient of wave <i>p</i> gives the trace at the prime <i>p</i>.',
  cues:[
   [0,'Each vertical line shows a Fourier coefficient, the weight of one wave in a modular form.'],
   [7,'The fifth coefficient is negative two. It agrees with our count modulo five.'],
   [14,'For the curve of conductor eleven, the thirty-first coefficient is seven. That gives twenty-five points.'],
   [22,'The Quanta curve gives the same count at thirty-one. Will the match last?'],
   [29,'At five we get one and two. Reciprocity asks for a match at every good prime.']
  ],
  note:'Where the coefficients come from', detail:[
   ['Two independent calculations', 'For y² = x³ − x we expand η(4z)²η(8z)². For 11.a2 we expand η(z)²η(11z)². Here q = exp(2πiz) and η(z) = q<sup>1/24</sup> ∏<sub>m≥1</sub>(1 − q<sup>m</sup>). Neither expansion uses the grid. For the Quanta example the site builds the series from point counts, so agreement is built in.'],
   ['Why prime coefficients matter', 'These forms are eigenvectors of the Hecke operators Tₚ. With a₁ = 1, the eigenvalue is aₚ. We have a<sub>mn</sub> = aₘaₙ when m and n are coprime. At good primes these examples also satisfy a<sub>p²</sub> = aₚ² − p. For the first curve, a₂₅ = (−2)² − 5 = −1.'],
   ['What modularity proves', 'For each elliptic curve over the rationals, a single modular form called a weight-two newform matches the traces at every good prime. Langlands reciprocity seeks a wider match between Galois representations, which encode arithmetic symmetries, and automorphic representations, which generalize modular forms.'],
   ['The link to Fermat’s Last Theorem', 'A counterexample would give a semistable elliptic curve called a Frey curve. Ribet’s work would rule out its modularity. Andrew Wiles, in part with Richard Taylor, proved modularity for semistable curves. Breuil, Conrad, Diamond and Taylor later completed the proof for all elliptic curves over the rationals.']
  ]},
 {tab:'Prime orbits', en:'Prime Orbits', title:'A prime as<br>a closed loop',
  text:'In Deninger’s picture the period is log p. The angle comes from the point count of the chosen curve at that prime.',
  cues:[
   [0,'Return to the guide curve at five. Picture each prime as a closed orbit.'],
   [6,'In this proposed geometry, the time for one lap is the natural log of the prime.'],
   [12,'The point count fixes the angle. At five the turn is about 117 degrees.'],
   [20,'Several orbits can share one picture. Their periods and angles vary. The linking is only a visual analogy.']
  ],
  note:'Where do the period and angle come from?',detail:[
    ['Why a loop?', 'One turn generates the fundamental group of a circle. Over a finite field the Frobenius map raises coordinates to their pth powers. It topologically generates the absolute Galois group, which is the profinite completion of the integers. This is a precise reason to compare the two.'],
    ['Why the natural log?', 'Elapsed times add while prime factors multiply. With t = log p, the weight exp(−st) becomes p⁻ˢ. After m laps we get p⁻ᵐˢ, just the weight of a prime power in an L-function. This explains the length assigned in the proposed geometry.'],
    ['Why this angle?', 'The roots of u² − aₚu + p = 0 have the form √p exp(±iθₚ), so aₚ = 2√p cos θₚ. The dial follows the positive angle. Its conjugate turns the other way. Only completed laps carry arithmetic meaning. The intermediate motion is illustrative.'],
    ['What happens after two laps?', 'Squaring each root and adding gives aₚ² − 2p, the trace of Frobenius squared. The symmetric square in the next scene adds the mixed product p once more.'],
    ['How to read Scholze’s sketch', 'In Deninger’s proposed picture the prime orbit has period log p. Pale tubes suggest p-adic regions, with local transverse slices. A tube surface near a prime stands for the Fargues–Fontaine curve for ℚₚ. Orange marks the region near infinity and gray a generic orbit. The crossings encode no computed arithmetic relation.']
  ]},
 {tab:'Lifts', en:'Functoriality', title:'Two roots,<br>three products',
  text:'Multiply two eigenvalues in pairs, counting the mixed product once. Can one global object account for the resulting triples at every good prime?',
  cues:[
   [0,'The two numbers add up to the trace. Their product is the prime. We show their directions.'],
   [7,'The symmetric square doubles each angle and adds a third angle of zero.'],
   [14,'The new trace is the old trace squared, minus the prime.'],
   [20,'Functoriality ties the triples at all these primes to one new object.']
  ],
  note:'From local data to a global lift', detail:[
   ['Why a circle?', 'At a good prime, α and β are the roots of u² − aₚu + p = 0. They are complex conjugates of absolute value √p. To plot directions on the unit circle we divide each root by √p and each product by p.'],
   ['Why subtract p?', 'Scale x by α and y by β. The quadratic terms x², xy and y² scale by α², αβ and β². Their factors add up to (α + β)² − αβ = aₚ² − p. If aₚ = 0, the two squares coincide and still count twice.'],
   ['The step from GL₂ to GL₃', 'GL₂ and GL₃ are groups of invertible matrices of sizes two and three. The algebra gives a triple at each good prime. The symmetric square theorem of Gelbart and Jacquet gives one automorphic representation of GL₃ that realizes all these triples. The lift need not be cuspidal, meaning it can have contributions from smaller groups.']
  ]},
 {tab:'Transport', en:'Local Systems', title:'A trip around<br>the torus',
  text:'Attach a vector space to each point of a complex curve. Carry a vector around a loop and watch which way it points when it returns.',
  cues:[
   [0,'On a complex curve the point we mark can move continuously. Watch it travel around the torus.'],
   [8,'Each point carries a complex line. The rule for moving vectors along a path is parallel transport.'],
   [16,'Go around the blue loop once. The vector comes back rotated by a quarter turn.'],
   [24,'The red loop gives a half turn. Together these two turns specify our local system.']
  ],
  note:'Three settings for the correspondence', detail:[
   ['Number fields', 'At a good prime, Frobenius records an arithmetic symmetry. Reciprocity compares its eigenvalues with data from Hecke operators. The number field theorem in constantterm/gln concerns specific classes of geometric Galois representations and L-algebraic automorphic representations.'],
   ['Curves over finite fields', 'A closed point plays the role of a prime. A sheaf assigns data to regions and specifies how they fit together. When a Hecke eigenrelation respects Frobenius, an alternating sum of Frobenius traces on the data at each point gives a numerical eigenvalue equation after suitable normalization.'],
   ['Complex curves', 'A local system gives a vector space at each point and transport unchanged by continuous deformations of a path with its endpoints fixed. The return map around a loop is called monodromy. Our two loops multiply a vector by i and −1. Going around both gives −i in either order.'],
   ['The geometric question', 'A vector bundle is a family of vector spaces that looks like a product in small neighborhoods. Geometric Langlands asks how a local system on a curve can determine a sheaf on the space of bundles. The torus illustrates rank one. For the higher-rank physical picture, take a curve of genus at least two and work on the smooth locus.']
  ]},
 {tab:'Lattice', en:'Pure Yang–Mills Theory', title:'Which loop<br>keeps its size?',
  text:'The blue square always takes four steps. The red loop keeps its physical size. As the grid gets finer, how many matrices go into each trip?',
  cues:[
   [0,'In pure Yang–Mills theory on a lattice, each directed edge carries a matrix.'],
   [7,'Halve the spacing. The blue square gets smaller and still takes four steps.'],
   [14,'The red loop keeps its size. Each time we halve the spacing, it takes twice as many steps.'],
   [21,'A limit for local fields leaves a separate question. What happens to a loop of fixed size?']
  ],
  note:'What the OpenAI construction covers', detail:[
   ['One grid, two scales', 'We see a two-dimensional slice of a four-dimensional lattice. Each matrix moves a vector along one edge. Multiply the matrices in travel order. At spacing a = L/2ⁿ the smallest square, called a plaquette, has perimeter 4a. The red loop keeps its perimeter of 4L and takes 4 · 2ⁿ matrices.'],
   ['Taking the limits', 'The November 2026 working group report describes OpenAI’s construction for a closed subgroup of a unitary group with simple real Lie algebra. The U(2) example later has a continuous center and falls outside this assumption. The report first takes a continuum limit along specified sequences of correlations of local fields at fixed volume. As the volume grows, it selects a common subsequence, separates phases and reconstructs a real-time quantum field theory.'],
   ['Questions the report leaves open', 'Is there a positive lower bound on the energy of excitations above the vacuum, known as a mass gap? Is the infinite-volume limit unique? How do Wilson loops in the continuum relate to local fields?'],
   ['A different theory ahead', 'Kapustin and Witten use a theory with extra fields required by supersymmetry. Their physical explanation of geometric Langlands also relies on an independent assumption called S-duality.']
  ]},
 {tab:'Wilson', en:'The Electric Line', title:'What a line<br>brings back',
  text:'The trace of transport around a closed loop is a number. Bring a Wilson line to a suitable boundary and the whole vector space enters the answer.',
  cues:[
   [0,'Two vectors travel around a loop. Their complex phases turn in opposite directions.'],
   [8,'The trace adds two points on the unit circle. Their vertical components cancel.'],
   [16,'At ninety degrees the trace is zero. The matrix still has an inverse.'],
   [23,'Now move the line to a boundary in a twisted supersymmetric theory.'],
   [29,'Here we keep the whole fiber and its transport.']
  ],
  note:'When does a Wilson line give a number?', detail:[
   ['Why the trace stays fixed', 'Multiply the matrices along a path γ to get U<sub>γ</sub>. A change of frame gives g<sub>end</sub> U<sub>γ</sub> g<sub>start</sub><sup>−1</sup>. On a loop the two g’s agree, so the trace stays fixed. This gives one number for each field configuration. Its expectation averages over configurations.'],
   ['What a trace forgets', 'For U = diag(e<sup>iθ</sup>, e<sup>−iθ</sup>) the trace is 2 cos θ. At θ = 90° it vanishes, while the determinant remains 1. The trace alone cannot tell us where an individual vector went.'],
   ['Changing the theory', 'Kapustin and Witten apply a topological twist to four-dimensional 𝒩 = 4 supersymmetric Yang–Mills theory and compactify on a curve C. At twist parameter t = i the Wilson line uses a complex connection A + iφ. Its transport can be more general than the rotations shown here.'],
   ['The electric boundary', 'In the electric B-model, fix a flat local system E. The boundary condition concentrated at E is called a point brane. A Wilson line labeled by a representation V tensors this brane with E(V)<sub>x</sub>, the whole vector space over x. For the line along time, fix x. Then let x travel on the curve to see how the fibers fit together.']
  ]},
 {tab:'’t Hooft', en:'The Magnetic Line', title:'A change at<br>one point',
  text:'Crossing a magnetic ’t Hooft line changes a bundle at one point on the curve. In one direction we allow a simple pole, a term that grows like 1/<i>z</i>.',
  cues:[
   [0,'A magnetic line prescribes how fields can become singular along it.'],
   [8,'In this two-dimensional fiber, the charge allows a pole along one line. We choose which line.'],
   [16,'Each point on this sphere stands for a complex line. Together the lines form the projective line.'],
   [24,'A Higgs field with two distinct eigenvalues leaves just two choices, its eigenlines.']
  ],
  note:'Why do the choices form a sphere?', detail:[
   ['What changes at x?', 'Take GL₂ with magnetic charge (1, 0). Choose a coordinate z that vanishes at x. A section assigns a vector to each point. Locally we start with pairs of holomorphic functions, 𝒪², and allow holomorphic multiples of z⁻¹v as well. Away from x, 1/z is regular and the bundles agree. In rank one the same operation sends L to L(x).'],
   ['Only the direction matters', 'Multiplying v by a nonzero complex number leaves the modified bundle unchanged. So the choice is a line [v] in ℂ². The set of all such lines is the complex projective line ℂℙ¹, topologically a sphere. Its points have coordinates [cos(θ/2) ∶ exp(iλ) sin(θ/2)].'],
   ['Why two poles survive', 'At x we can treat the Higgs field as a matrix. To preserve the modified bundle it must send the chosen line into itself. For a diagonal matrix with distinct eigenvalues only the two coordinate axes work. These eigenlines sit at the north and south poles of the sphere.']
  ]},
 {tab:'Hecke', en:'Hecke Operators', title:'Paths that<br>meet again',
  text:'Return to a finite field and drop the Higgs condition. Any line is a choice. After two modifications, several paths can reach the same lattice.',
  cues:[
   [0,'Over the field of three elements there are four possible lines. Pick one for the first move.'],
   [8,'Each choice gives four more moves. Four times four gives sixteen paths.'],
   [15,'All four red paths meet again. Each of the twelve blue paths ends somewhere different.'],
   [23,'That gives thirteen endpoints. Applying the operator twice counts the shared endpoint four times.']
  ],
  note:'How to count paths that meet', detail:[
   ['One step', 'Here q is the field size. A lattice stores the local sections we allow, with coefficients in the power series ring 𝒪 = 𝔽<sub>q</sub>[[z]]. The lattice keeps rank two. At each step the quotient of the new lattice by the old has dimension one over 𝔽<sub>q</sub>. The lines have q possible slopes plus the vertical. The operator T adds the function values over all q + 1 choices.'],
   ['Why the red paths meet', 'Starting from Λ₀, every first move can reach z⁻¹Λ₀ in one more step. This allows a simple pole in both directions, type (1, 1). For type (2, 0) the final lattice modulo Λ₀ is 𝒪/(z²). It has only one nonzero proper submodule, generated by z, so the middle lattice is unique.'],
   ['The symmetric square returns', 'Let Z denote the shared move and T₂₀ sum the others. Then T² = T₂₀ + (q + 1)Z. Put H = T/√q. Now H² − Z = (T₂₀ + Z)/q. For eigenvalues u + v of H and uv of Z on a common eigenvector, the left side gives u² + uv + v². Compare the circle with u = α/√p and v = β/√p.'],
   ['From a sum to geometry', 'On a complex curve there are infinitely many directions. A Hecke correspondence records both bundles and how they agree away from x. The Hecke functor pulls a sheaf back along one projection, combines it with the appropriate kernel, then pushes it forward along the other projection.']
  ]},
 {tab:'S-duality', en:'S-Duality', title:'Electric and<br>magnetic lines',
  text:'An electric line gives a vector space at each point. A magnetic line changes a bundle. S-duality predicts how the two actions fit together.',
  cues:[
   [0,'One label names both an electric representation and a magnetic charge.'],
   [7,'The Wilson line brings a fiber. The magnetic line changes a bundle at a point.'],
   [15,'Duality predicts that we get the original sheaf back, tensored with that fiber.'],
   [23,'From primes to quantum fields, the link is an eigenvalue equation.']
  ],
  note:'Reading the geometric eigenvalue equation', detail:[
   ['One label for two lines', 'A representation tells us how a group acts on a vector space. The highest weight of an irreducible representation V of the dual group specifies a magnetic charge, a dominant coweight of the original group. For GL₂ the standard representation gives charge (1, 0).'],
   ['What replaces the eigenvalue?', 'In Tₚf = aₚf, the function f returns multiplied by a number. In ℋ<sub>V,x</sub>(ℱ<sub>E</sub>) ≃ E(V)<sub>x</sub> ⊗ ℱ<sub>E</sub>, a vector space takes the place of that number. Choose a basis for the fiber and you see one copy of the sheaf per basis vector. As x moves, the fibers form a local system. The identifications must respect tensor products of representations.'],
   ['Why physics predicts this', 'In the Kapustin–Witten picture, S-duality carries the Wilson action in the electric B-model to the ’t Hooft action in the magnetic A-model. Interpreting suitable boundary conditions as modules over differential operators on the moduli stack of bundles gives the Hecke eigenrelation.'],
   ['What supports each claim?', 'We counted the finite-field paths directly. The physical argument assumes S-duality. The geometric Langlands theorem in characteristic zero has an independent mathematical proof. Number field reciprocity and the pure Yang–Mills construction address separate questions.']
  ]}
];
