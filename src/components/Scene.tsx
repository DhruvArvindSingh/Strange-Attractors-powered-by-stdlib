'use client';

import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { useControls, button, folder } from 'leva';
import { AttractorParticles } from './AttractorParticles';
import { AttractorType } from '@/lib/attractors';

// Info shown in the bottom-left overlay for each attractor type
const ATTRACTOR_INFO: Record<
  AttractorType,
  { description: string; equations: string[]; stdlibNote: string }
> = {
  lorenz: {
    description: 'The butterfly — discovered by Edward Lorenz in 1963 while modelling atmospheric convection.',
    equations: ['dx/dt = σ(y − x)', 'dy/dt = x(ρ − z) − y', 'dz/dt = xy − βz'],
    stdlibNote: 'Pure polynomial derivatives — no special functions needed.',
  },
  rossler: {
    description: 'Proposed by Otto Rössler in 1976. Simpler than Lorenz; one nonlinear term.',
    equations: ['dx/dt = −y − z', 'dy/dt = x + ay', 'dz/dt = b + z(x − c)'],
    stdlibNote: 'Pure polynomial derivatives — no special functions needed.',
  },
  thomas: {
    description: 'René Thomas\'s cyclically symmetric system. Dissipative chaos from pure sinusoids.',
    equations: ['dx/dt = sin(y) − bx', 'dy/dt = sin(z) − by', 'dz/dt = sin(x) − bz'],
    stdlibNote: '@stdlib/math-base-special-sin used for sin(·) — IEEE 754 compliant.',
  },
};

// Camera starting positions tuned per attractor (different spatial scales)
const CAMERA_PRESETS: Record<AttractorType, [number, number, number]> = {
  lorenz:  [0, 10, 80],
  rossler: [0, 5, 60],
  thomas:  [0, 0, 12],
};

export function Scene() {
  const [resetKey, setResetKey] = useState(0);

  const controls = useControls({
    attractor: {
      label: 'Attractor',
      options: { 'Lorenz (butterfly)': 'lorenz', 'Rössler': 'rossler', 'Thomas': 'thomas' },
      value: 'lorenz' as AttractorType,
    },
    speed:         { label: 'Speed',     value: 1.0,   min: 0.1,  max: 3.0,   step: 0.05 },
    particleCount: { label: 'Particles', value: 15000, min: 2000, max: 40000, step: 1000 },
    'Reset': button(() => setResetKey(k => k + 1)),

    // Lorenz
    sigma: { label: 'L: σ (sigma)', value: 10,    min: 1,    max: 20,  step: 0.1  },
    rho:   { label: 'L: ρ (rho)',   value: 28,    min: 0.5,  max: 50,  step: 0.1  },
    beta:  { label: 'L: β (beta)',  value: 2.667, min: 0.1,  max: 5,   step: 0.01 },

    // Rössler
    rA: { label: 'R: a', value: 0.2, min: 0.05, max: 0.5, step: 0.01 },
    rB: { label: 'R: b', value: 0.2, min: 0.05, max: 0.5, step: 0.01 },
    rC: { label: 'R: c', value: 5.7, min: 1.0,  max: 12,  step: 0.1  },

    // Thomas
    tB: { label: 'T: b (dissipation)', value: 0.19, min: 0.05, max: 0.45, step: 0.005 },
  });

  const { attractor, speed, particleCount, sigma, rho, beta, rA, rB, rC, tB } = controls;
  const lorenz  = { sigma, rho, beta };
  const rossler = { a: rA, b: rB, c: rC };
  const thomas  = { b: tB };

  const type = attractor as AttractorType;
  const info = ATTRACTOR_INFO[type];
  const camPos = CAMERA_PRESETS[type];

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#000008', position: 'relative' }}>

      {/* ── Three.js canvas ── */}
      <Canvas
        camera={{ position: camPos, fov: 60, near: 0.1, far: 2000 }}
        gl={{ antialias: false, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#000008']} />

        <AttractorParticles
          key={`${resetKey}-${type}-${particleCount}`}
          type={type}
          lorenz={lorenz}
          rossler={rossler}
          thomas={thomas}
          speed={speed}
          count={particleCount}
        />

        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.05}
          minDistance={1}
          maxDistance={500}
        />

        <EffectComposer>
          <Bloom
            intensity={1.8}
            luminanceThreshold={0.05}
            luminanceSmoothing={0.85}
            mipmapBlur
          />
        </EffectComposer>
      </Canvas>

      {/* ── Title overlay (top-left) ── */}
      <div style={{
        position: 'absolute', top: 20, left: 20,
        pointerEvents: 'none', userSelect: 'none',
      }}>
        <div style={{ fontSize: '1.4rem', fontWeight: 700, letterSpacing: '0.05em', color: '#fff' }}>
          Strange Attractors
        </div>
        <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginTop: 4 }}>
          powered by @stdlib &nbsp;·&nbsp; drag to orbit &nbsp;·&nbsp; scroll to zoom
        </div>
      </div>

      {/* ── Attractor info panel (bottom-left) ── */}
      <div style={{
        position: 'absolute', bottom: 24, left: 20,
        background: 'rgba(0,0,0,0.55)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 8,
        padding: '14px 18px',
        maxWidth: 360,
        pointerEvents: 'none',
        userSelect: 'none',
        backdropFilter: 'blur(4px)',
      }}>
        <div style={{ fontSize: '0.85rem', color: '#aef', marginBottom: 8, fontWeight: 600 }}>
          {type.charAt(0).toUpperCase() + type.slice(1)} Attractor
        </div>
        <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.55)', marginBottom: 10, lineHeight: 1.5 }}>
          {info.description}
        </div>
        <div style={{ fontFamily: 'monospace', fontSize: '0.68rem', color: '#8cf', lineHeight: 1.8 }}>
          {info.equations.map(eq => <div key={eq}>{eq}</div>)}
        </div>
        <div style={{
          marginTop: 10, fontSize: '0.65rem',
          color: 'rgba(255,200,100,0.6)', fontStyle: 'italic',
        }}>
          stdlib: {info.stdlibNote}
        </div>
      </div>

      {/* ── Colour legend (bottom-right) ── */}
      <div style={{
        position: 'absolute', bottom: 24, right: 260,
        pointerEvents: 'none', userSelect: 'none',
        display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4,
      }}>
        <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.35)' }}>velocity magnitude</div>
        <div style={{
          width: 120, height: 8, borderRadius: 4,
          background: 'linear-gradient(to right, #0066ff, #00ffcc, #aaff00, #ffff88)',
        }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', width: 120 }}>
          <span style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.3)' }}>slow</span>
          <span style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.3)' }}>fast</span>
        </div>
      </div>
    </div>
  );
}
