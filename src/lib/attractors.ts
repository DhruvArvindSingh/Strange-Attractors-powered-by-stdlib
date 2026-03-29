import { sin } from './stdmath';

/**
 * Attractor derivative functions.
 *
 * Each returns [dx/dt, dy/dt, dz/dt] for the given position and parameters.
 * The caller integrates with a small dt (Euler method).
 *
 * Thomas attractor uses @stdlib/math-base-special-sin for sin(y), sin(z), sin(x).
 * Lorenz and Rössler are polynomial — no trig needed.
 */

export type AttractorType = 'lorenz' | 'rossler' | 'thomas';

// ─── Lorenz ────────────────────────────────────────────────────────────────
// dx/dt = σ(y − x)
// dy/dt = x(ρ − z) − y
// dz/dt = xy − βz
// Classic params: σ=10, ρ=28, β=8/3 ≈ 2.667
export interface LorenzParams {
  sigma: number;
  rho: number;
  beta: number;
}

export function lorenzDerivatives(
  x: number, y: number, z: number,
  p: LorenzParams
): [number, number, number] {
  return [
    p.sigma * (y - x),
    x * (p.rho - z) - y,
    x * y - p.beta * z,
  ];
}

// ─── Rössler ───────────────────────────────────────────────────────────────
// dx/dt = −y − z
// dy/dt = x + ay
// dz/dt = b + z(x − c)
// Classic params: a=0.2, b=0.2, c=5.7
export interface RosslerParams {
  a: number;
  b: number;
  c: number;
}

export function rosslerDerivatives(
  x: number, y: number, z: number,
  p: RosslerParams
): [number, number, number] {
  return [
    -y - z,
    x + p.a * y,
    p.b + z * (x - p.c),
  ];
}

// ─── Thomas ────────────────────────────────────────────────────────────────
// Cyclically symmetric — uses stdlib's sin for mathematical rigor
// dx/dt = sin(y) − bx
// dy/dt = sin(z) − by
// dz/dt = sin(x) − bz
// Classic params: b=0.19
export interface ThomasParams {
  b: number;
}

export function thomasDerivatives(
  x: number, y: number, z: number,
  p: ThomasParams
): [number, number, number] {
  return [
    sin(y) - p.b * x,
    sin(z) - p.b * y,
    sin(x) - p.b * z,
  ];
}
