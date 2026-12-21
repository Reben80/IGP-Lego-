# Developer / agent handoff

Read `README.md` before changing this app. Treat `dist/` as the canonical source, and `build/MathArtPlay LEGO Pattern Lab.html` as generated output. This is a dependency-free static web app. Do not add a framework or server unless the owner requests functionality that requires one.

## Important invariants

- Stud-center pitch = 8 mm. A plate labeled `1×n` spans `n - 1` stud-center intervals, not `n`.
- Pattern counts at default geometry: one star 16 edges; 2×2 star field 64; 3×3 field 144; maple unit 40; 2×2 maple 144; Delhi tile 72; seven-tile Delhi 468.
- The Delhi data is normalized to unit `u` and encodes 48 vertices. Exact length classes are `1`, `sqrt(3) - 1`, `1/sqrt(3)`, and `1 - 1/sqrt(3)`; do not round its source geometry to integer studs.
- Same-joint incident edges need different layers. Preserve the original single-pattern layer plan when valid; repeated units may need recoloring.
- Distinguish fixed-joint length error, free-joint fit residual, and joint displacement. Do not describe any of these as proof of physical LEGO fit or rigidity.
- Use the actual selected stud spans in the inventory and dimension calculations. Do not claim a composite link is a standard part or count it as one physical plate without a designed assembly.

## Change workflow

1. Edit the appropriate file(s) in `dist/`.
2. Run `node --check dist/app.js` and `node tests/geometry.test.cjs`.
3. Test affected controls in a browser. Check small and repeated patterns, span overrides, both tolerance and scale, layer visibility, the free-joint fit, and exports as applicable.
4. Run `python3 scripts/build-standalone.py` to regenerate the offline HTML and the repository-root GitHub Pages entry page.
5. Update README with changes and remaining limitations.

Do not claim a deployment succeeded unless the hosting service returns a successful deployment and verified URL. Preserve existing private access settings, and do not put site credentials, tokens, or repo identities into portable handoffs.
