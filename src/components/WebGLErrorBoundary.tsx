'use client';

import { Component, ReactNode } from 'react';

interface Props { children: ReactNode }
interface State { error: Error | null }

export class WebGLErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    if (this.state.error) {
      const isWebGL = this.state.error.message.toLowerCase().includes('webgl');
      return (
        <div style={{
          width: '100vw', height: '100vh', background: '#000010',
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          fontFamily: 'monospace', color: '#fff', gap: 16, padding: 24,
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '1.2rem', color: '#f66' }}>
            {isWebGL ? 'WebGL context failed to create' : 'Render error'}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', maxWidth: 480, lineHeight: 1.7 }}>
            {isWebGL ? (
              <>
                Your browser blocked hardware WebGL. Try launching Chrome with:<br />
                <code style={{ color: '#8cf', display: 'block', margin: '10px 0', fontSize: '0.75rem' }}>
                  google-chrome --ignore-gpu-blocklist --enable-webgl
                </code>
                Or open this page in <strong>Firefox</strong> — WebGL works on Linux/AMD by default.
              </>
            ) : (
              this.state.error.message
            )}
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
