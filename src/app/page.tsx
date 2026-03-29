import dynamic from 'next/dynamic';
import { WebGLErrorBoundary } from '@/components/WebGLErrorBoundary';

// Canvas must be client-only — no SSR
const Scene = dynamic(() => import('@/components/Scene').then(m => m.Scene), {
  ssr: false,
  loading: () => (
    <div style={{
      width: '100vw', height: '100vh', background: '#000',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: '#fff', fontFamily: 'monospace', fontSize: '0.9rem', opacity: 0.5,
    }}>
      initializing stdlib...
    </div>
  ),
});

export default function Home() {
  return (
    <WebGLErrorBoundary>
      <Scene />
    </WebGLErrorBoundary>
  );
}
