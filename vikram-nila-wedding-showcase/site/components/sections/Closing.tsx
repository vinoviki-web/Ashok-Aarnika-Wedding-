'use client';

import { useEffect, useRef, useState } from 'react';
import { wedding } from '@/data/wedding';
import { rail } from '@/lib/rail';
import { useStore, type Lamp } from '@/lib/store';
import { Chapter, isControl, reveal } from './Chapter';

/* ───────── 11. Shower Your Blessings ───────── */

export function Blessings() {
  const count = useStore((s) => s.blessingCount);
  const lamps = useStore((s) => s.lamps);
  const [text, setText] = useState('');
  const [status, setStatus] = useState('');
  const pending = useRef(0);
  const flush = useRef<number | null>(null);
  const lastBurst = useRef(0);

  useEffect(() => {
    fetch('/api/blessings')
      .then((r) => r.json())
      .then((d: { count: number; lamps: Lamp[] }) => useStore.setState({ blessingCount: d.count ?? 0, lamps: d.lamps ?? [] }))
      .catch(() => {});
  }, []);

  const shower = (x: number, y: number) => {
    const now = performance.now();
    if (now - lastBurst.current < 70) return;
    lastBurst.current = now;
    rail.bursts.push({ x: (x / window.innerWidth) * 2 - 1, y: -(y / window.innerHeight) * 2 + 1, z: 0 });
    useStore.setState({ blessingCount: useStore.getState().blessingCount + 1 });
    pending.current++;
    // Batch the count: many taps become one request after a short window.
    if (flush.current === null)
      flush.current = window.setTimeout(async () => {
        flush.current = null;
        const added = pending.current;
        pending.current = 0;
        try {
          const res = await fetch('/api/blessings', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ increment: added }) });
          const d = await res.json();
          if (d.accepted) useStore.setState({ blessingCount: Math.max(useStore.getState().blessingCount, d.count) });
        } catch {
          /* the local count already moved; the next batch will try again */
        }
      }, 1200);
  };

  const send = async () => {
    const message = text.trim();
    if (!message) return;
    const temp = { id: `local-${Date.now()}`, text: message };
    useStore.setState({ lamps: [...useStore.getState().lamps, temp] });
    setText('');
    setStatus('Your lamp is floating on the tank.');
    try {
      const res = await fetch('/api/blessings', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ message }) });
      const d = await res.json();
      if (!d.accepted) throw new Error();
      useStore.setState({ blessingCount: Math.max(useStore.getState().blessingCount + 1, d.count) });
    } catch {
      setStatus('Your lamp is lit here, but we could not save it. Please try once more.');
    }
  };

  return (
    <Chapter
      i={10}
      vh={300}
      className="over"
      onPointerDown={(e) => !isControl(e.target) && shower(e.clientX, e.clientY)}
      onPointerMove={(e) => (e.buttons > 0 || e.pointerType === 'touch') && !isControl(e.target) && shower(e.clientX, e.clientY)}
    >
      <div className="at-top stack">
        <h2 className="title">Shower Your Blessings</h2>
        <p className="lede">Tap or drag to scatter akshathai and petals.</p>
        <p className="count" aria-live="polite">
          <strong>{count.toLocaleString('en-IN')}</strong> blessings showered
        </p>
      </div>
      <div className="at-bottom stack">
        {lamps.length > 0 && (
          <ul className="wishes" aria-label="Recent blessings">
            {lamps.slice(-3).map((l) => (
              <li key={l.id}>“{l.text}”</li>
            ))}
          </ul>
        )}
        <form
          className="glass blessing-form"
          onSubmit={(e) => {
            e.preventDefault();
            void send();
          }}
        >
          <label className="sr" htmlFor="blessing">
            Write a short blessing
          </label>
          <input id="blessing" value={text} onChange={(e) => setText(e.target.value)} maxLength={140} placeholder="Write a short blessing…" />
          <button className="btn" type="submit">
            Float a lamp
          </button>
        </form>
        <p className="small" role="status">
          {status}
        </p>
      </div>
    </Chapter>
  );
}

/* ───────── 12. A Thousand Lamps ───────── */

export function ThousandLamps() {
  const done = useStore((s) => s.lampsDone);
  const [started, setStarted] = useState(false);
  const start = () => {
    if (rail.waveStart < 0) rail.waveStart = performance.now();
    setStarted(true);
  };
  useEffect(() => {
    const cb = () => {
      if (rail.waveStart >= 0) setStarted(true);
    };
    rail.frame.add(cb);
    return () => void rail.frame.delete(cb);
  }, []);
  const c = wedding.couple;
  return (
    <Chapter
      i={11}
      vh={340}
      className="over"
      onClick={(e) => {
        if (!isControl(e.target)) start();
      }}
    >
      <div className="at-top stack rv" style={reveal(0, 0.5)}>
        <h2 className="title">A Thousand Lamps</h2>
        {!started && (
          <button className="btn" onClick={start}>
            Light the first lamp
          </button>
        )}
        <p className="lede" role="status">
          {done ? 'Every lamp in the courtyard is lit.' : started ? 'The flame is passing from lamp to lamp…' : 'One flame is enough to begin.'}
        </p>
      </div>
      <div className="center stack rv" style={reveal(0.58)}>
        <p className="eyebrow">{wedding.closing.line}</p>
        <p className="names small">
          {c.first} <span className="amp">&amp;</span> {c.second}
        </p>
        <p className="script">{wedding.closing.signOff}</p>
        <button className="btn ghost" onClick={() => rail.jump(1)}>
          Return to the gopuram
        </button>
        {wedding.closing.credits && <p className="small credits">{wedding.closing.credits}</p>}
      </div>
    </Chapter>
  );
}
