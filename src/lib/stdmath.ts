/* eslint-disable @typescript-eslint/no-require-imports */

/**
 * stdlib wrappers
 *
 * Individual @stdlib packages are CJS modules that export the function directly
 * as `module.exports`. We use require() with explicit type assertions so
 * TypeScript is satisfied and the intent is clear.
 *
 * Packages used:
 *   @stdlib/math-base-special-sin   — sine (IEEE 754 compliant)
 *   @stdlib/math-base-special-cos   — cosine
 *   @stdlib/math-base-special-exp   — natural exponential
 *   @stdlib/random-base-normal      — normal distribution PRNG (.factory)
 *   @stdlib/blas-base-dnrm2         — BLAS L1: Euclidean norm of a Float64Array
 */

export const sin: (x: number) => number =
  require('@stdlib/math-base-special-sin');

export const cos: (x: number) => number =
  require('@stdlib/math-base-special-cos');

export const exp: (x: number) => number =
  require('@stdlib/math-base-special-exp');

// dnrm2(N, x, stride) → Euclidean norm of N elements in x with given stride
export const dnrm2: (n: number, x: Float64Array, stride: number) => number =
  require('@stdlib/blas-base-dnrm2');

// normal.factory(mu, sigma, opts) → seeded PRNG () => number
const _normal = require('@stdlib/random-base-normal');
export const normalFactory: (
  mu: number,
  sigma: number,
  opts?: { seed?: number }
) => () => number = _normal.factory.bind(_normal);
