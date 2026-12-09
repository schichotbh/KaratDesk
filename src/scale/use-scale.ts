import { useEffect, useRef, useState } from 'react';
import type { ScaleConnection, ScaleState } from './connection';
import { createScale } from './create-scale';
import { createDemoScale } from './demo-scale';

export function useScale() {
  const [state, setState] = useState<ScaleState>({ kind: 'disconnected' });
  const [demo, setDemo] = useState(false);
  const conn = useRef<ScaleConnection | null>(null);

  useEffect(() => () => void conn.current?.disconnect(), []);

  const connect = async (useDemo = false) => {
    await conn.current?.disconnect();
    conn.current = useDemo ? createDemoScale() : createScale();
    setDemo(useDemo);
    await conn.current.connect(setState);
  };

  return {
    state,
    demo,
    hardwareSupported: createScale().isSupported(),
    connect: () => connect(false),
    connectDemo: () => connect(true),
    disconnect: async () => { await conn.current?.disconnect(); conn.current = null; setDemo(false); setState({ kind: 'disconnected' }); },
    tare: () => conn.current?.tare(),
  };
}
