# M.A.S.A. Scientific Core — API and Numerical Contract

Version: 1.0.0  
Runtime: dependency-free JavaScript; browser global and CommonJS export  
Primary source: `assets/js/masa-scientific-core.js`  
Regression suite: `tests/scientific-core.test.cjs`

## Purpose

This module provides small, deterministic numerical primitives that can be shared by static GitHub Pages applications. It is not a domain model, engineering design package, GIS engine, or substitute for standards-based verification.

## Browser integration

Load the script before the page-specific application:

```html
<script src="/assets/js/masa-scientific-core.js"></script>
<script>
  const result = MASA_SCIENTIFIC_CORE.convert(2.5, 'km', 'm');
</script>
```

For project sites hosted below a path prefix, use the repository's correct relative asset path (for example, `../assets/js/masa-scientific-core.js`) or a path generated from the site's configured base path. Do not copy the root-site absolute path into a project site without checking it.

Node.js tests may import the same source with `require('../assets/js/masa-scientific-core.js')`.

## API

| Function | Contract |
|---|---|
| `finiteNumber(value, name?)` | Converts a numeric string or number to a finite number. Rejects blank strings, NaN and infinities. |
| `assertRange(value, options)` | Validates inclusive bounds by default; supports `minExclusive` and `maxExclusive`. |
| `convert(value, fromUnit, toUnit)` | Converts only within the same declared physical dimension. Temperature conversion is affine; other listed conversions use scale factors. |
| `roundTo(value, decimals=0)` | Rounds to 0–12 decimal places. |
| `interpolateLinear(x, x0, x1, y0, y1)` | Linear interpolation/extrapolation; rejects equal x bounds. |
| `integrateTrapezoid(x, y)` | Composite trapezoidal integration for finite y values and strictly increasing x values. |
| `quantile(sortedValues, probability)` | Linear interpolation between adjacent order statistics; input must already be sorted ascending. |
| `describe(values)` | Count, min, max, arithmetic mean, sample standard deviation (n−1), P5, median and P95. |

## Unit registry

| Dimension | Units |
|---|---|
| Length | m, km, cm, mm |
| Area | m2, km2, ha |
| Volume | m3, L |
| Mass | kg, g, t |
| Pressure | Pa, kPa, MPa, bar |
| Speed | m/s, km/h |
| Volumetric flow | m3/s, L/s |
| Angle | rad, deg |
| Temperature | K, C, F |

The registry is deliberately explicit. Unsupported units must not be silently inferred. Add a unit only with a documented dimension, scale, offset and conversion test. Unit symbols are API identifiers, not a complete localized unit-formatting system.

## Numerical conventions

- Inputs must be finite. Blank strings are not interpreted as zero.
- Range endpoints are inclusive unless the matching exclusive flag is true.
- Temperature is mapped to kelvin using an affine transformation before conversion.
- Quantiles use position `(n − 1) × p` and linear interpolation between adjacent sorted values.
- Standard deviation is the sample estimate using denominator `n − 1`; a single-value sample returns zero.
- Trapezoidal integration uses `Σ[(xᵢ − xᵢ₋₁)(yᵢ + yᵢ₋₁)/2]`; x must be strictly increasing.

## Validation

Run:

```bash
node --check assets/js/masa-scientific-core.js
node tests/scientific-core.test.cjs
```

GitHub Actions runs these checks for relevant pushes and pull requests. The tests verify API contracts and selected reference calculations; they do not prove fitness for every engineering application.

## Engineering use and limitations

A consuming calculator remains responsible for:
1. declaring the physical meaning and unit of every input and output;
2. checking domain-specific limits, sign conventions, boundary conditions and significant figures;
3. citing the governing equation, standard edition and source data;
4. validating against independent hand calculations, published benchmarks or verified software;
5. documenting uncertainty, model assumptions and applicability limits.

Do not use a successful unit test as evidence of code compliance, model calibration, safety certification or design approval. Do not place API keys, private datasets or privileged credentials in browser code.
