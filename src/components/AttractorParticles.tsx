'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  lorenzDerivatives, rosslerDerivatives, thomasDerivatives,
  AttractorType, LorenzParams, RosslerParams, ThomasParams,
} from '@/lib/attractors';
import { dnrm2 } from '@/lib/stdmath';
import { createInitialPositions, resetParticle } from '@/lib/particles';

interface Props {
  type: AttractorType;
  lorenz: LorenzParams;
  rossler: RosslerParams;
  thomas: ThomasParams;
  speed: number;
  count: number;
}

/**
 * Pre-allocated Float64Array reused every frame so we never alloc in the hot
 * loop. dnrm2 from @stdlib/blas-base-dnrm2 needs a Float64Array input.
 */
const velBuf = new Float64Array(3);

/**
 * Map a normalised speed t ∈ [0,1] to an RGB triplet.
 * Gradient: deep blue → cyan → lime → yellow → white
 */
function speedToRGB(t: number, out: Float32Array, base: number): void {
  const c = Math.min(t, 1.0);
  if (c < 0.33) {
    const s = c / 0.33;
    out[base]     = 0;
    out[base + 1] = s * 0.8;
    out[base + 2] = 1.0;
  } else if (c < 0.66) {
    const s = (c - 0.33) / 0.33;
    out[base]     = s * 0.2;
    out[base + 1] = 0.8 + s * 0.2;
    out[base + 2] = 1.0 - s;
  } else {
    const s = (c - 0.66) / 0.34;
    out[base]     = 0.2 + s * 0.8;
    out[base + 1] = 1.0;
    out[base + 2] = s;
  }
}

export function AttractorParticles({ type, lorenz, rossler, thomas, speed, count }: Props) {
  const pointsRef = useRef<THREE.Points>(null);

  // Positions initialised once via stdlib normal PRNG (seeded, reproducible)
  const positions = useMemo(() => createInitialPositions(count), [count]);

  // Colors buffer — filled every frame based on velocity magnitude
  const colors = useMemo(() => {
    const c = new Float32Array(count * 3);
    c.fill(0.3);
    return c;
  }, [count]);

  // Running estimate of max speed for normalising colours
  const maxSpeedRef = useRef(1.0);

  useFrame(() => {
    if (!pointsRef.current) return;
    const dt = speed * 0.002;
    let frameMax = 0;

    for (let i = 0; i < count; i++) {
      const idx = i * 3;
      const x = positions[idx];
      const y = positions[idx + 1];
      const z = positions[idx + 2];

      // Compute derivatives from the chosen attractor
      let dx: number, dy: number, dz: number;
      if (type === 'lorenz') {
        [dx, dy, dz] = lorenzDerivatives(x, y, z, lorenz);
      } else if (type === 'rossler') {
        [dx, dy, dz] = rosslerDerivatives(x, y, z, rossler);
      } else {
        [dx, dy, dz] = thomasDerivatives(x, y, z, thomas);
      }

      // Euler step
      positions[idx]     = x + dx * dt;
      positions[idx + 1] = y + dy * dt;
      positions[idx + 2] = z + dz * dt;

      // Guard: reset any particle that escapes or becomes NaN
      const ax = Math.abs(positions[idx]);
      const ay = Math.abs(positions[idx + 1]);
      const az = Math.abs(positions[idx + 2]);
      if (!isFinite(ax + ay + az) || ax + ay + az > 300) {
        resetParticle(positions, i);
      }

      // Velocity magnitude via stdlib BLAS dnrm2
      // Reuse pre-allocated Float64Array to avoid GC churn
      velBuf[0] = dx;
      velBuf[1] = dy;
      velBuf[2] = dz;
      const spd = dnrm2(3, velBuf, 1);
      if (spd > frameMax) frameMax = spd;

      // Colour mapped to normalised speed
      speedToRGB(spd / maxSpeedRef.current, colors, idx);
    }

    // Exponential moving average keeps colour range stable while adapting
    maxSpeedRef.current = maxSpeedRef.current * 0.95 + frameMax * 0.05;

    const geom = pointsRef.current.geometry;
    (geom.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    (geom.attributes.color as THREE.BufferAttribute).needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          array={positions}
          count={count}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          array={colors}
          count={count}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.1}
        vertexColors
        transparent
        opacity={0.9}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}
