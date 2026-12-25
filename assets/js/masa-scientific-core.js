(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.MASA_SCIENTIFIC_CORE = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const UNITS = Object.freeze({
    m:   { dimension: 'length', scale: 1, offset: 0 },
    km:  { dimension: 'length', scale: 1000, offset: 0 },
    cm:  { dimension: 'length', scale: 0.01, offset: 0 },
    mm:  { dimension: 'length', scale: 0.001, offset: 0 },
    m2:  { dimension: 'area', scale: 1, offset: 0 },
    km2: { dimension: 'area', scale: 1e6, offset: 0 },
    ha:  { dimension: 'area', scale: 10000, offset: 0 },
    m3:  { dimension: 'volume', scale: 1, offset: 0 },
    L:   { dimension: 'volume', scale: 0.001, offset: 0 },
    kg:  { dimension: 'mass', scale: 1, offset: 0 },
    g:   { dimension: 'mass', scale: 0.001, offset: 0 },
    t:   { dimension: 'mass', scale: 1000, offset: 0 },
    Pa:  { dimension: 'pressure', scale: 1, offset: 0 },
    kPa: { dimension: 'pressure', scale: 1000, offset: 0 },
    MPa: { dimension: 'pressure', scale: 1e6, offset: 0 },
    bar: { dimension: 'pressure', scale: 1e5, offset: 0 },
    'm/s':  { dimension: 'speed', scale: 1, offset: 0 },
    'km/h': { dimension: 'speed', scale: 1 / 3.6, offset: 0 },
    'm3/s': { dimension: 'volumetric-flow', scale: 1, offset: 0 },
    'L/s':  { dimension: 'volumetric-flow', scale: 0.001, offset: 0 },
    rad: { dimension: 'angle', scale: 1, offset: 0 },
    deg: { dimension: 'angle', scale: Math.PI / 180, offset: 0 },
    K: { dimension: 'temperature', scale: 1, offset: 0 },
    C: { dimension: 'temperature', scale: 1, offset: 273.15 },
    F: { dimension: 'temperature', scale: 5 / 9, offset: 255.3722222222222 }
  });

  function finiteNumber(value, name) {
    const label = name || 'Value';
    if (typeof value === 'string' && value.trim() === '') {
      throw new TypeError(label + ' must be a finite number; empty input is not valid.');
    }
    const number = typeof value === 'number' ? value : Number(value);
    if (!Number.isFinite(number)) {
      throw new TypeError(label + ' must be a finite number.');
    }
    return number;
  }

  function assertRange(value, options) {
    const opts = options || {};
    const number = finiteNumber(value, opts.name);
    if (opts.min !== undefined) {
      const min = finiteNumber(opts.min, 'Minimum');
      if (opts.minExclusive ? number <= min : number < min) {
        throw new RangeError((opts.name || 'Value') + ' is below the permitted range.');
      }
    }
    if (opts.max !== undefined) {
      const max = finiteNumber(opts.max, 'Maximum');
      if (opts.maxExclusive ? number >= max : number > max) {
        throw new RangeError((opts.name || 'Value') + ' is above the permitted range.');
      }
    }
    return number;
  }

  function convert(value, fromUnit, toUnit) {
    const number = finiteNumber(value);
    const from = UNITS[fromUnit];
    const to = UNITS[toUnit];
    if (!from || !to) throw new RangeError('Unknown unit. Use a unit supported by the scientific core.');
    if (from.dimension !== to.dimension) {
      throw new TypeError('Incompatible unit dimensions: ' + from.dimension + ' and ' + to.dimension + '.');
    }
    const baseValue = number * from.scale + from.offset;
    return (baseValue - to.offset) / to.scale;
  }

  function roundTo(value, decimals) {
    const number = finiteNumber(value);
    const places = decimals === undefined ? 0 : decimals;
    if (!Number.isInteger(places) || places < 0 || places > 12) {
      throw new RangeError('Decimals must be an integer from 0 to 12.');
    }
    const factor = 10 ** places;
    return Math.round((number + Number.EPSILON * Math.sign(number)) * factor) / factor;
  }

  function interpolateLinear(x, x0, x1, y0, y1) {
    const values = [x, x0, x1, y0, y1].map((v, i) => finiteNumber(v, 'Interpolation argument ' + (i + 1)));
    const [target, xa, xb, ya, yb] = values;
    if (xa === xb) throw new RangeError('Interpolation bounds x0 and x1 must differ.');
    return ya + ((target - xa) / (xb - xa)) * (yb - ya);
  }

  function integrateTrapezoid(xValues, yValues) {
    if (!Array.isArray(xValues) || !Array.isArray(yValues) || xValues.length !== yValues.length || xValues.length < 2) {
      throw new TypeError('Trapezoidal integration requires equal x/y arrays with at least two points.');
    }
    const x = xValues.map((v, i) => finiteNumber(v, 'x[' + i + ']'));
    const y = yValues.map((v, i) => finiteNumber(v, 'y[' + i + ']'));
    let area = 0;
    for (let i = 1; i < x.length; i += 1) {
      const dx = x[i] - x[i - 1];
      if (dx <= 0) throw new RangeError('x values must be strictly increasing.');
      area += dx * (y[i] + y[i - 1]) / 2;
    }
    return area;
  }

  function quantile(sortedValues, probability) {
    if (!Array.isArray(sortedValues) || sortedValues.length === 0) {
      throw new TypeError('Quantile requires a non-empty array.');
    }
    const p = assertRange(probability, { min: 0, max: 1, name: 'Probability' });
    const values = sortedValues.map((v, i) => finiteNumber(v, 'values[' + i + ']'));
    for (let i = 1; i < values.length; i += 1) {
      if (values[i] < values[i - 1]) throw new RangeError('Quantile input must be sorted in ascending order.');
    }
    const position = (values.length - 1) * p;
    const lower = Math.floor(position);
    const upper = Math.ceil(position);
    return values[lower] + (values[upper] - values[lower]) * (position - lower);
  }

  function describe(values) {
    if (!Array.isArray(values) || values.length === 0) {
      throw new TypeError('Statistics require a non-empty array.');
    }
    const data = values.map((v, i) => finiteNumber(v, 'values[' + i + ']'));
    const sorted = data.slice().sort((a, b) => a - b);
    const mean = data.reduce((sum, value) => sum + value, 0) / data.length;
    const squared = data.reduce((sum, value) => sum + (value - mean) ** 2, 0);
    const standardDeviation = data.length > 1 ? Math.sqrt(squared / (data.length - 1)) : 0;
    return Object.freeze({
      count: data.length,
      min: sorted[0],
      max: sorted[sorted.length - 1],
      mean,
      sampleStandardDeviation: standardDeviation,
      p05: quantile(sorted, 0.05),
      median: quantile(sorted, 0.5),
      p95: quantile(sorted, 0.95)
    });
  }

  return Object.freeze({
    version: '1.0.0',
    supportedUnits: Object.freeze(Object.keys(UNITS)),
    finiteNumber,
    assertRange,
    convert,
    roundTo,
    interpolateLinear,
    integrateTrapezoid,
    quantile,
    describe
  });
});
