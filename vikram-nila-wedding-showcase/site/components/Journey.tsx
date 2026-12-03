'use client';

import dynamic from 'next/dynamic';
import Lenis from 'lenis';
import { useEffect, useRef, useState } from 'react';
import { chapters, wedding } from '@/data/wedding';
import { unlockAudio } from '@/lib/audio';
import { lin, rail } from '@/lib/rail';
import { useStore } from '@/lib/store';
import { Ascent, Gopuram, Opening, PillarHall, Threshold } from './sections/Arrival';
import { Celebrations, Feast, Gallery, Muhurtham, Story, Venue } from './sections/Middle';
import { Blessings, ThousandLamps } from './sections/Closing';

const World = dynamic(() => import('./scene/World'), { ssr: false });

export default function Journey() {
  const root = useRef<HTMLDivElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const ready = useStore((s) => s.ready);
  const muted = useStore((s) => s.muted);
  const [active, setActive] = useState(0);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    rail.reduced = reduced;
    const lenis = reduced ? null : new Lenis({ autoRaf: false, lerp: 0.1 });
    const secs = Array.from(root.current!.querySelectorAll<HTMLElement>('section[data-chapter]'));
    let bounds: { top: number; h: number; sticky: boolean }[] = [];
    const measure = () => {
      bounds = secs.map((s) => ({ top: s.offsetTop, h: s.offsetHeight, sticky: s.dataset.sticky === '1' }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener('resize', measure);

    const lastVar: number[] = secs.map(() => -1);
    let lastActive = 0;
    let raf = 0;
    const tick = (t: number) => {
      lenis?.raf(t);
      const y = window.scrollY;
      const vh = window.innerHeight;
      let i = 0;
      for (let k = 0; k < bounds.length; k++) if (y >= bounds[k].top - 0.5) i = k;
      const b = bounds[i];
      let f = 0;
      if (b.sticky) {
        // While a chapter is pinned it covers 0…0.9; the last 0.1 is the hand-off to the next one.
        const stickyEnd = b.top + b.h - vh;
        f = y <= stickyEnd ? lin(y, b.top, stickyEnd) * 0.9 : 0.9 + lin(y, stickyEnd, b.top + b.h) * 0.1;
      } else f = lin(y, b.top, b.top + b.h);
      rail.p = i + f;

      secs.forEach((s, k) => {
        const v = k === i ? Math.round(f * 1000) / 1000 : k < i ? 1 : 0;
        if (lastVar[k] !== v) {
          lastVar[k] = v;
          s.style.setProperty('--p', String(v));
        }
      });
      if (flash.current) flash.current.style.opacity = String(Math.max(0, 1 - Math.abs(rail.p - 5.0) / 0.05) * (reduced ? 0 : 0.7));
      if (i !== lastActive) {
        lastActive = i;
        setActive(i);
      }
      rail.frame.forEach((cb) => cb());
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    rail.jump = (chapter) => {
      measure();
      const top = bounds[chapter].top + (chapter === 0 ? 0 : 2);
      if (lenis) lenis.scrollTo(top, { duration: 1.8 });
      else window.scrollTo(0, top);
    };
    rail.pauseScroll = (paused) => {
      if (paused) lenis?.stop();
      else lenis?.start();
      document.documentElement.style.overflow = paused ? 'hidden' : '';
    };

    const unlock = () => unlockAudio();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    // If the 3D scene is slow to start, do not hold the guest at the veil.
    const timeout = window.setTimeout(() => useStore.getState().setReady(), 4500);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timeout);
      ro.disconnect();
      window.removeEventListener('resize', measure);
      lenis?.destroy();
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('loading', !ready);
  }, [ready]);

  const go = (i: number) => {
    setMenu(false);
    rail.jump(i);
  };

  return (
    <div ref={root} className="journey">
      <div className="stage" aria-hidden="true">
        <World eventSource={root} />
      </div>
      <div ref={flash} className="flash" aria-hidden="true" />

      <header className="bar">
        <button className="chip" aria-expanded={menu} aria-controls="chapter-menu" onClick={() => setMenu((m) => !m)}>
          <span className="mono">{wedding.couple.monogram}</span>
          <span className="sr">Chapters</span>
        </button>
        <button className="chip" aria-pressed={!muted} onClick={() => useStore.getState().toggleMute()}>
          {muted ? 'Sound off' : 'Sound on'}
        </button>
      </header>

      {menu && (
        <nav id="chapter-menu" className="menu" aria-label="Chapters" data-lenis-prevent>
          <ol>
            {chapters.map((c, i) => (
              <li key={c}>
                <button aria-current={active === i ? 'step' : undefined} onClick={() => go(i)}>
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  {c}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      )}

      <nav className="dots" aria-label="Chapter rail">
        {chapters.map((c, i) => (
          <button key={c} aria-label={c} title={c} aria-current={active === i ? 'step' : undefined} onClick={() => go(i)} />
        ))}
      </nav>

      <main>
        <Opening />
        <Gopuram />
        <Ascent />
        <Threshold />
        <PillarHall />
        <Story />
        <Muhurtham />
        <Celebrations />
        <Venue />
        <Feast />
        <Blessings />
        <ThousandLamps />
      </main>
      <Gallery />

      <div className={`veil ${ready ? 'gone' : ''}`} aria-hidden={ready}>
        <p>{wedding.couple.monogram}</p>
        <span>Lighting the lanterns…</span>
      </div>
    </div>
  );
}
