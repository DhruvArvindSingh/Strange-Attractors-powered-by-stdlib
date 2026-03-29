import { normalFactory } from './stdmath';

/**
 * Initialize particle positions using @stdlib/random-base-normal.
 *
 * We use stdlib's seeded normal PRNG (Mersenne Twister under the hood) so
 * the initial scatter is reproducible and follows a proper Gaussian — not
 * the approximate Box-Muller of Math.random().
 *
 * Particles start tightly clustered near the attractor's basin of attraction.
 * Spread is kept small (0.5) so they converge onto the attractor quickly.
 */
export function createInitialPositions(count: number, spread = 0.5): Float32Array {
  const rng = normalFactory(0.0, spread, { seed: 42 });
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3]     = rng();
    positions[i * 3 + 1] = rng();
    positions[i * 3 + 2] = rng();
  }
  return positions;
}

/**
 * Re-seed a single particle back to a small cluster near the origin.
 * Called when a particle diverges (|pos| > threshold or NaN).
 * Uses Math.random() here intentionally — divergence resets are rare
 * and determinism doesn't matter for them.
 */
export function resetParticle(positions: Float32Array, i: number): void {
  const idx = i * 3;
  positions[idx]     = (Math.random() - 0.5) * 0.2;
  positions[idx + 1] = (Math.random() - 0.5) * 0.2;
  positions[idx + 2] = (Math.random() - 0.5) * 0.2;
}
