/* Caption times are in seconds from the start of each scene. */
const storyEN = [
  {
    tab:"Prelude", en:"The Langlands Program", title:"From primes<br>to quantum fields",
    text:"What connects point counts on an elliptic curve to electricity and magnetism in a quantum field? Start with an eigenvalue.",
    cues: [
      [0,"A matrix reverses this vector and doubles its length. It stays on the same line."],
      [8,"The multiplier, minus two, is an eigenvalue. What stays the same, and what multiplies it?"],
      [16,"Now replace the vector by a function. Could counting points tell us its eigenvalue?"],
      [23,"The complex points of an elliptic curve form a torus like this."],
      [30,"Let’s solve the same equation using remainders modulo five."]
    ],
    note:"Finding your way around",
    detail: [
      ["Why a torus?","Write E(ℂ) for the complex points of our elliptic curve. Tile the complex plane by translating a parallelogram along a lattice Λ. Identify points that differ by a translation from one tile to another. This glues opposite sides together and gives a torus. The blue and red loops go around it in two independent directions."],
      ["One equation, two settings","The torus shows the shape of the complex solutions. If we do arithmetic modulo a prime, the same equation has a finite set of solutions. We’ll find them by testing coordinates on a new grid."],
      ["What to watch for","If Av = λv for a nonzero vector v, the matrix A acts on that vector by a single number. In number theory a Hecke operator can act on a function in just this way. What takes the place of λ in geometry?"]
    ]
  },
  {
    tab:"Points", en:"Counting Points", title:"How many points<br>on this curve?",
    text:"Use remainders modulo a prime <i>p</i> for both coordinates. Each blue dot solves the equation. One more point lies at infinity.",
    cues: [
      [0,"Modulo five, each coordinate ranges from zero to four. Try each pair."],
      [7,"At x equal to two we need a square with remainder one. Both one and four work."],
      [15,"Seven blue points, plus the point at infinity, give eight in all."],
      [22,"Five plus one minus eight gives negative two. Why call this number a trace?"],
      [30,"A theorem explains the count. Frobenius acts on a two-dimensional space attached to the curve. Its diagonal entries sum to negative two."]
    ],
    note:"Try the count by hand",
    detail: [
      ["Why add a point?","Completing the curve in the projective plane adds one point at infinity, [0∶1∶0]. If the grid shows b solutions, the total is N = b + 1."],
      ["Where Frobenius enters","The Frobenius map raises each coordinate to the power p. Even if we allow solutions in larger finite fields, the points fixed by this map are exactly the ones defined over 𝔽ₚ. At a good prime p, where the curve stays smooth, the Frobenius trace is aₚ = p + 1 − N = p − b. Where is the two-dimensional space? Choose a prime ℓ different from p. Track points that return to the identity when added to themselves ℓ, ℓ², ℓ³ times and so on. Compatible sequences of these points give the Tate module. Allowing ℓ-adic coefficients in the field ℚℓ gives a two-dimensional space. For curve A at 5, in a suitable basis its matrix has rows (0, −5) and (1, −2). Its trace is −2 and its determinant is 5. The point count formula connects this linear map to the solutions of the equation."],
      ["Can one trace identify a curve?","Compare C from the Quanta film with B. Modulo 31 the dots move, yet both grids show 24 solutions and a trace of 7. Switch to 5. Curve B gives 1 and C gives 2. Each curve has its own matching modular form."]
    ]
  },
  {
    tab:"Reciprocity", en:"Reciprocity", title:"One number,<br>two viewpoints",
    text:"Modularity pairs the curve with a highly symmetric function f. The Hecke operator Tₚ multiplies f by the trace we just computed.",
    cues: [
      [0,"A modular form is a function with special symmetries. Break it into waves."],
      [7,"The bars give the weights of the waves. The fifth is minus two, just like our trace."],
      [15,"A Hecke operator combines transformed copies of the function. Here the result is the same function times minus two."],
      [25,"That multiplier is an eigenvalue, just as for a matrix. Try another prime."],
      [32,"At thirteen, both numbers become six. A prime is good if the reduced curve stays smooth."],
      [41,"Modularity says that this one function matches the traces of this curve at every good prime."]
    ],
    note:"Where the coefficients come from",
    detail: [
      ["What does Tₚ do?","This linear operator changes the input to f in several prescribed ways and takes a weighted sum of the resulting functions. Our f has a special property. The sum is a scalar multiple of f. Modularity pairs one curve with one such function."],
      ["Two independent calculations","For y² = x³ − x we expand η(4z)²η(8z)². For 11.a2 we expand η(z)²η(11z)². Here q = exp(2πiz) and η(z) = q<sup>1/24</sup> ∏<sub>m≥1</sub>(1 − q<sup>m</sup>). Neither expansion uses the grid. For the Quanta example the site builds the series from point counts, so agreement is built in."],
      ["Why prime coefficients matter","These forms are eigenvectors of the Hecke operators Tₚ. With a₁ = 1, the eigenvalue is aₚ. We have a<sub>mn</sub> = aₘaₙ when m and n are coprime. At good primes these examples also satisfy a<sub>p²</sub> = aₚ² − p. For the first curve, a₂₅ = (−2)² − 5 = −1."],
      ["What modularity proves","For each elliptic curve over the rationals, a single modular form called a weight-two newform matches the traces at every good prime. Langlands reciprocity seeks a wider match between Galois representations, which encode arithmetic symmetries, and automorphic representations, which generalize modular forms."],
      ["The link to Fermat’s Last Theorem","A counterexample would give a semistable elliptic curve called a Frey curve. Ribet’s work would rule out its modularity. Andrew Wiles, in part with Richard Taylor, proved modularity for semistable curves. Breuil, Conrad, Diamond and Taylor later completed the proof for all elliptic curves over the rationals."],
      ["What is a good prime?","At a good prime, reducing the equation still gives a smooth elliptic curve. Our menu uses only primes that work for all three equations."]
    ]
  },
  {
    tab:"Prime orbits", en:"Prime Orbits", title:"A prime as<br>a closed loop",
    text:"In Deninger’s picture a prime has period log p. The prime and the trace also determine two complex numbers. The dial follows one of them.",
    cues: [
      [0,"Return to five. In a proposed geometric model, one lap takes the natural log of five."],
      [8,"Find two complex numbers. Their sum is the trace, minus two, and their product is five."],
      [16,"A quadratic gives minus one plus or minus two i. Their directions are mirror images."],
      [24,"The upper angle is about 117 degrees. Other primes can give different turns."],
      [30,"The way these orbits interlock is just a visual analogy."]
    ],
    note:"Where do the period and angle come from?",
    detail: [
      ["Why a loop?","One turn generates the fundamental group of a circle. Over a finite field the Frobenius map raises coordinates to their pth powers. It topologically generates the absolute Galois group, which is the profinite completion of the integers. This is a precise reason to compare the two."],
      ["Why the natural log?","Elapsed times add while prime factors multiply. With t = log p, the weight exp(−st) becomes p⁻ˢ. After m laps we get p⁻ᵐˢ, just the weight of a prime power in an L-function. This explains the length assigned in the proposed geometry."],
      ["Why this angle?","The roots of u² − aₚu + p = 0 have the form √p exp(±iθₚ), so aₚ = 2√p cos θₚ. The dial follows the positive angle. Its conjugate turns the other way. Only completed laps carry arithmetic meaning. The intermediate motion is illustrative."],
      ["What happens after two laps?","Squaring each root and adding gives aₚ² − 2p, the trace of Frobenius squared. The symmetric square in the next scene adds the mixed product p once more."],
      ["How to read Scholze’s sketch","In Deninger’s proposed picture the prime orbit has period log p. Pale tubes suggest p-adic regions, with local transverse slices. A tube surface near a prime stands for the Fargues–Fontaine curve for ℚₚ. Orange marks the region near infinity and gray a generic orbit. The crossings encode no computed arithmetic relation."]
    ]
  },
  {
    tab:"Lifts", en:"Functoriality", title:"Two roots,<br>three products",
    text:"The same two roots give three products, α², αβ and β². Can one new object explain these triples at every good prime?",
    cues: [
      [0,"Move both roots onto the unit circle, keeping their directions."],
      [7,"Square each root and multiply the two together. The mixed product has angle zero."],
      [14,"Restore the lengths. Their sum is the old trace squared minus five, giving minus one."],
      [22,"One global object accounts for all these triples. That is functoriality here."]
    ],
    note:"From local data to a global lift",
    detail: [
      ["Why a circle?","At a good prime, α and β are the roots of u² − aₚu + p = 0. They are complex conjugates of absolute value √p. To plot directions on the unit circle we divide each root by √p and each product by p."],
      ["Why subtract p?","Scale x by α and y by β. The quadratic terms x², xy and y² scale by α², αβ and β². Their factors add up to (α + β)² − αβ = aₚ² − p. If aₚ = 0, the two squares coincide and still count twice."],
      ["The step from GL₂ to GL₃","GL₂ and GL₃ are groups of invertible matrices of sizes two and three. The algebra gives a triple at each good prime. The symmetric square theorem of Gelbart and Jacquet gives one automorphic representation of GL₃ that realizes all these triples. The lift need not be cuspidal, meaning it can have contributions from smaller groups."]
    ]
  },
  {
    tab:"Transport", en:"Local Systems", title:"From a number<br>to a space",
    text:"Replace a prime by a point x on a complex curve X. In place of one number, we get a vector space at x, called a fiber. Paths let us carry vectors between fibers.",
    cues: [
      [0,"We used an elliptic curve to study primes. Now points on a new complex curve play the role of primes."],
      [8,"On the arithmetic side, one rule ties the Frobenius matrices together. It comes from the Galois representation of the elliptic curve."],
      [17,"In geometry, a local system tells us how to transport vectors along paths."],
      [25,"Minus two was a trace on a two-dimensional space. Here we keep the whole space at a point, called its fiber."],
      [33,"The function becomes a sheaf. A function assigns numbers. A sheaf also records how local data fit together."],
      [41,"Above is the curve. Fitting vector spaces together along it gives a bundle. Each dot below represents one bundle. The sheaf lives below."],
      [51,"Try a one-dimensional example on a torus. Give each point a complex line. A blue loop turns a vector ninety degrees."],
      [60,"The red loop turns it halfway around. A local system specifies what transformation each loop produces."]
    ],
    note:"Two spaces and one analogy",
    detail: [
      ["What lives where?","The base curve is X. On X the local system ℒ assigns a vector space ℒₓ to each point x and gives rules for transport. A second space records bundles B on X together with their symmetries. This is the moduli stack of bundles. The automorphic sheaf ℱ lives there. A dot in our sketch stands for one bundle and omits its possible symmetries."],
      ["Can a point return while a vector reverses?","A loop brings the point back. Transport around that loop acts on its fiber. The red loop acts by −1, so two laps act by (−1)² = 1. This action is called monodromy. A different local system could assign 1 to the very same loop. Intermediate angles depend on the frame."],
      ["Why a second curve?","Our arithmetic elliptic curve E gives a Galois representation ρ<sub>E</sub>, a rule turning symmetries of numbers into matrices. Its geometric counterpart is a local system ℒ. Points of the base curve X take the role of primes. We use a torus as X just to make two loops easy to see."],
      ["Number fields","At a good prime, Frobenius records an arithmetic symmetry. Reciprocity compares its eigenvalues with data from Hecke operators. The number field theorem in constantterm/gln concerns specific classes of geometric Galois representations and L-algebraic automorphic representations."],
      ["Curves over finite fields","A closed point plays the role of a prime. A sheaf assigns data to regions and specifies how they fit together. When a Hecke eigenrelation respects Frobenius, an alternating sum of Frobenius traces on the data at each point gives a numerical eigenvalue equation after suitable normalization."],
      ["Complex curves","A local system gives a vector space at each point and transport unchanged by continuous deformations of a path with its endpoints fixed. The return map around a loop is called monodromy. Our two loops multiply a vector by i and −1. Going around both gives −i in either order."],
      ["The geometric question","A vector bundle is a family of vector spaces that looks like a product in small neighborhoods. Geometric Langlands asks how a local system on a curve can determine a sheaf on the space of bundles. The torus illustrates rank one. For the higher-rank physical picture, take a curve of genus at least two and work on the smooth locus."]
    ]
  },
  {
    tab:"Yang–Mills", en:"Pure Yang–Mills", title:"Which loop<br>keeps its size?",
    text:"Can we construct the four-dimensional quantum theory and prove a gap above the vacuum? Start by counting matrices around a loop.",
    cues: [
      [0,"A field assigns values, like temperatures on a map. A gauge field tells us how to compare vectors at nearby points."],
      [8,"One way to study pure Yang–Mills theory starts with a lattice. Each directed edge carries a transport matrix."],
      [16,"Halve the spacing. The blue square shrinks, but one lap still takes four matrices."],
      [23,"The red loop keeps its physical size. Halve the spacing and it needs twice as many matrices."],
      [30,"So understanding tiny squares still leaves a question about loops of fixed size."]
    ],
    note:"From a lattice to the mass gap question",
    detail: [
      ["Where is the quantum part?","The picture shows the lattice. Choosing all the edge matrices gives one field configuration. Quantum theory considers many configurations. In the Euclidean lattice model, one computes a loop observable on each configuration and takes a weighted average."],
      ["One grid, two scales","We see a two-dimensional slice of a four-dimensional lattice. Each matrix moves a vector along one edge. Multiply the matrices in travel order. At spacing a = L/2ⁿ the smallest square, called a plaquette, has perimeter 4a. The red loop keeps its perimeter of 4L and takes 4 · 2ⁿ matrices."],
      ["Taking the limits","The November 2026 working group report describes OpenAI’s construction for a closed subgroup of a unitary group with simple real Lie algebra. The U(2) example later has a continuous center and falls outside this assumption. The report first takes a continuum limit along specified sequences of correlations of local fields at fixed volume. As the volume grows, it selects a common subsequence, separates phases and reconstructs a real-time quantum field theory."],
      ["Questions the report leaves open","Is there a positive lower bound on the energy of excitations above the vacuum, known as a mass gap? Is the infinite-volume limit unique? How do Wilson loops in the continuum relate to local fields?"],
      ["A different theory ahead","Kapustin and Witten use a theory with extra fields required by supersymmetry. Their physical explanation of geometric Langlands also relies on an independent assumption called S-duality."]
    ]
  },
  {
    tab:"Wilson", en:"The Electric Line", title:"What a line<br>brings back",
    text:"Use an electric charge as a probe. A Wilson loop takes the trace of transport around a closed path. At a special boundary in a supersymmetric theory, the Wilson line keeps the whole fiber.",
    cues: [
      [0,"Imagine a charge probing the field. Follow what happens to two directions along its path."],
      [7,"At the end of a loop, add the two complex numbers on the diagonal. Their sum is the Wilson loop."],
      [15,"At ninety degrees the two terms cancel. The trace is zero, but both directions survive."],
      [23,"Now switch to a supersymmetric theory. A boundary condition specifies how fields may behave at an edge."],
      [31,"Fix a point on the curve. The charge traces out a Wilson line in time. Bring it to a special boundary."],
      [40,"It attaches the whole fiber to the boundary condition. Here that fiber is a two-dimensional vector space."]
    ],
    note:"When does a Wilson line give a number?",
    detail: [
      ["Why the trace stays fixed","Multiply the matrices along a path γ to get U<sub>γ</sub>. A change of frame gives g<sub>end</sub> U<sub>γ</sub> g<sub>start</sub><sup>−1</sup>. On a loop the two g’s agree, so the trace stays fixed. This gives one number for each field configuration. Its expectation averages over configurations."],
      ["What a trace forgets","For U = diag(e<sup>iθ</sup>, e<sup>−iθ</sup>) the trace is 2 cos θ. At θ = 90° it vanishes, while the determinant remains 1. The trace alone cannot tell us where an individual vector went."],
      ["Does zero slope imply stability?","Let U be the SU(2) transport around one lattice square. Up to a coupling factor, its contribution to the Wilson action is 1 − Tr(U)/2 = 1 − cos θ. In radians the derivative is sin θ, zero at both 0 and π. The second derivative is cos θ, positive at the minimum and negative at the maximum. This calculation concerns one term. A mass gap concerns the energy spectrum of the whole theory."],
      ["Changing the theory","Kapustin and Witten apply a topological twist to four-dimensional 𝒩 = 4 supersymmetric Yang–Mills theory and compactify on the curve X. At twist parameter t = i the Wilson line uses a complex connection A + iφ. Its transport can be more general than the rotations shown here."],
      ["The electric boundary","In the electric B-model, fix a local system ℒ. The boundary condition concentrated there is called a point brane. A Wilson line in the standard representation tensors this brane with ℒₓ, the whole vector space over x. For the line along time, fix x. Then let x travel on the curve to see how the fibers fit together."]
    ]
  },
  {
    tab:"’t Hooft", en:"The Magnetic Line", title:"A change at<br>one point",
    text:"Fit a vector space at each point into a family along the curve. This is a bundle. An ’t Hooft line changes it only at x, allowing a term like 1/z in one direction.",
    cues: [
      [0,"In the dual theory try a magnetic probe. Recall the vector spaces fitted together over a curve. They form a bundle."],
      [9,"The magnetic probe is an ’t Hooft line. At the marked point it allows a term like one over z in one direction."],
      [18,"A direction here is a complex line. Each point on this sphere represents one choice."],
      [25,"Try an extra condition. The matrix shown must preserve the line. Only two eigenlines survive."],
      [34,"Remove that condition. Each modification yields a bundle. The sheaf gives data there. A Hecke operation gathers those data."]
    ],
    note:"Why do the choices form a sphere?",
    detail: [
      ["What changes at x?","Take GL₂ with magnetic charge (1, 0). Choose a coordinate z that vanishes at x. A section assigns a vector to each point. Locally we start with pairs of holomorphic functions, 𝒪², and allow holomorphic multiples of z⁻¹v as well. Away from x, 1/z is regular and the bundles agree. In rank one the same operation sends L to L(x)."],
      ["Only the direction matters","Multiplying v by a nonzero complex number leaves the modified bundle unchanged. So the choice is a line [v] in ℂ². The set of all such lines is the complex projective line ℂℙ¹, topologically a sphere. Its points have coordinates [cos(θ/2) ∶ exp(iλ) sin(θ/2)]."],
      ["Why two poles survive","At x we can treat the Higgs field as a matrix. To preserve the modified bundle it must send the chosen line into itself. For a diagonal matrix with distinct eigenvalues only the two coordinate axes work. These eigenlines sit at the north and south poles of the sphere."],
      ["How can modifying bundles act on a sheaf?","Start with a bundle B. Each permitted modification at x gives a bundle B′ where the sheaf ℱ has data. The Hecke operation collects those data to produce new data at B. As B varies we obtain a new sheaf. The next scene models this collection by a finite sum."]
    ]
  },
  {
    tab:"Hecke", en:"Hecke Operators", title:"Paths that<br>meet again",
    text:"A Hecke operation combines the allowed changes. Try a finite example. Give each endpoint a value and add it once per path.",
    cues: [
      [0,"A Hecke operation gathers the allowed changes. First work with numbers modulo three."],
      [8,"There are four directions per step. Two steps give sixteen paths."],
      [15,"Four red paths meet. Twelve blue paths end separately. That makes thirteen endpoints."],
      [23,"How does the operator act on a function? For every path, add the value at its endpoint."],
      [31,"Blue gets one and red two. The sum, twenty, is the new function’s value at the start."]
    ],
    note:"How to count paths that meet",
    detail: [
      ["What does this share with Tₚ?","Both gather a prescribed collection of local changes. Tₚ acted on a modular form. Here we count paths over a finite field, then return to a geometric operation on a complex curve. The objects and normalizations differ."],
      ["One step","Here q is the field size. A lattice stores the local sections we allow, with coefficients in the power series ring 𝒪 = 𝔽<sub>q</sub>[[z]]. The lattice keeps rank two. At each step the quotient of the new lattice by the old has dimension one over 𝔽<sub>q</sub>. The lines have q possible slopes plus the vertical. The operator T adds the function values over all q + 1 choices."],
      ["Why the red paths meet","Starting from Λ₀, every first move can reach z⁻¹Λ₀ in one more step. This allows a simple pole in both directions, type (1, 1). For type (2, 0) the final lattice modulo Λ₀ is 𝒪/(z²). It has only one nonzero proper submodule, generated by z, so the middle lattice is unique."],
      ["The symmetric square returns","Let Z denote the shared move and T₂₀ sum the others. Then T² = T₂₀ + (q + 1)Z. Put H = T/√q. Now H² − Z = (T₂₀ + Z)/q. For eigenvalues u + v of H and uv of Z on a common eigenvector, the left side gives u² + uv + v². Compare the circle with u = α/√p and v = β/√p."],
      ["From a sum to geometry","On a complex curve there are infinitely many directions. A Hecke correspondence records both bundles and how they agree away from x. The Hecke functor pulls a sheaf back along one projection, combines it with the appropriate kernel, then pushes it forward along the other projection."]
    ]
  },
  {
    tab:"S-duality", en:"S-Duality", title:"Electric and<br>magnetic lines",
    text:"S-duality exchanges electric and magnetic probes. A local system ℒ and its matching sheaf ℱ satisfy one relation at every point x. Gathering modifications matches tensoring with the fiber at x.",
    cues: [
      [0,"S-duality predicts two descriptions of the same physics. An electric probe in one becomes a magnetic probe in the other."],
      [9,"On the magnetic side, Hecke modifies bundles at one point and gathers the sheaf data at the resulting bundles."],
      [17,"On the electric side, a Wilson line attaches the fiber of the local system at that same point to a boundary condition."],
      [26,"The local system and its matching sheaf obey one rule at every point. The sheaf returns tensored with the fiber there."],
      [35,"For a two-dimensional fiber, choose a basis. The result looks like two copies of the original sheaf."],
      [43,"An eigenvalue was a number. Here a vector space takes its place. Physics motivates the correspondence. The geometric theorem has a separate mathematical proof."]
    ],
    note:"Reading the geometric eigenvalue equation",
    detail: [
      ["One label for two lines","A representation tells us how a group acts on a vector space. The highest weight of an irreducible representation V of the dual group specifies a magnetic charge, a dominant coweight of the original group. For GL₂ the standard representation gives charge (1, 0)."],
      ["What stays the same?","In Tₚf = aₚf, the function f returns. For the standard representation we write ℋₓ(ℱ) ≃ ℒₓ ⊗ ℱ. The sheaf ℱ returns. More generally each representation V of the dual group gives a fiber ℒ(V)ₓ and an operation ℋ<sub>V,x</sub>. As x moves on X the fibers form a local system. The identifications must fit together in x and respect tensor products of representations."],
      ["Why physics predicts this","In the Kapustin–Witten picture, S-duality carries the Wilson action in the electric B-model to the ’t Hooft action in the magnetic A-model. Interpreting suitable boundary conditions as modules over differential operators on the moduli stack of bundles gives the Hecke eigenrelation."],
      ["What supports each claim?","We counted the finite-field paths directly. The physical argument assumes S-duality. The geometric Langlands theorem in characteristic zero has an independent mathematical proof. Number field reciprocity and the pure Yang–Mills construction address separate questions."]
    ]
  }
];
