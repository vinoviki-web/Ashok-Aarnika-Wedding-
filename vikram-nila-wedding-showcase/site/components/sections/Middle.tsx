'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { wedding } from '@/data/wedding';
import { googleCalendarUrl, icsFile } from '@/lib/calendar';
import { rail, storyPos, storyQ } from '@/lib/rail';
import { useStore } from '@/lib/store';
import { Chapter, isControl, reveal } from './Chapter';

/* ───────── 6. Our Story ───────── */

export function Story() {
  const track = useRef<HTMLDivElement>(null);
  const index = useStore((s) => s.storyIndex);
  useEffect(() => {
    const cb = () => {
      if (rail.p < 4.8 || rail.p > 6.2 || !track.current) return;
      track.current.style.transform = `translate3d(${-storyPos(storyQ(rail.p), wedding.story.length) * 100}vw,0,0)`;
    };
    rail.frame.add(cb);
    return () => void rail.frame.delete(cb);
  }, []);
  return (
    <Chapter i={5} vh={520} className="over story">
      <div className="at-top stack">
        <h2 className="title">Our Story</h2>
      </div>
      <div className="story-bottom">
        <div className="track" ref={track}>
          {wedding.story.map((m, i) => (
            <article key={m.title} className="moment" aria-hidden={i !== index}>
              <p className="eyebrow">{m.when}</p>
              <h3>{m.title}</h3>
              <p>{m.copy}</p>
            </article>
          ))}
        </div>
        <svg className="kolam-line" viewBox="0 0 600 30" preserveAspectRatio="none" aria-hidden="true">
          <path pathLength={1} d="M0 15 C 25 -8, 50 -8, 75 15 S 125 38, 150 15 S 200 -8, 225 15 S 275 38, 300 15 S 350 -8, 375 15 S 425 38, 450 15 S 500 -8, 525 15 S 575 38, 600 15" />
        </svg>
        <button className="btn ghost" onClick={() => useStore.setState({ gallery: index })}>
          View photographs
        </button>
      </div>
    </Chapter>
  );
}

export function Gallery() {
  const ref = useRef<HTMLDialogElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const previous = useRef<HTMLElement | null>(null);
  const active = useStore((s) => s.gallery);
  const photos = [...wedding.story.map((m) => ({ photo: m.photo, alt: m.alt, caption: m.title })), ...wedding.extraPhotos];
  const n = photos.length;

  useEffect(() => {
    const d = ref.current!;
    if (active !== null && !d.open) {
      previous.current = document.activeElement as HTMLElement | null;
      d.showModal();
      rail.pauseScroll(true);
      closeBtn.current?.focus();
    }
  }, [active]);

  const step = (dir: number) => useStore.setState({ gallery: ((active ?? 0) + dir + n) % n });
  const photo = photos[Math.min(active ?? 0, n - 1)];

  return (
    <dialog
      ref={ref}
      className="gallery"
      aria-label="Photographs"
      data-lenis-prevent
      onClose={() => {
        useStore.setState({ gallery: null });
        rail.pauseScroll(false);
        previous.current?.focus();
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') step(-1);
        if (e.key === 'ArrowRight') step(1);
      }}
    >
      <figure>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo.photo} alt={photo.alt} />
        <figcaption>{photo.caption}</figcaption>
      </figure>
      <div className="gallery-controls">
        <button className="btn ghost" onClick={() => step(-1)}>
          Previous
        </button>
        <span aria-live="polite">
          {(active ?? 0) + 1} / {n}
        </span>
        <button className="btn ghost" onClick={() => step(1)}>
          Next
        </button>
        <button ref={closeBtn} className="btn" onClick={() => ref.current?.close()}>
          Close
        </button>
      </div>
    </dialog>
  );
}

/* ───────── 7. Muhurtham ───────── */

function Countdown() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  if (now === null) return null;
  const left = Math.max(0, new Date(wedding.ceremony.start).getTime() - now);
  const s = Math.floor(left / 1000);
  const parts: [string, number][] = [
    ['days', Math.floor(s / 86400)],
    ['hours', Math.floor(s / 3600) % 24],
    ['minutes', Math.floor(s / 60) % 60],
    ['seconds', s % 60],
  ];
  return (
    <div className="countdown" role="timer" aria-label="Time until the muhurtham">
      {parts.map(([label, v]) => (
        <div key={label}>
          <strong>{String(v).padStart(2, '0')}</strong>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}

export function Muhurtham() {
  const lit = useStore((s) => s.wicks.filter(Boolean).length);
  const [flipped, setFlipped] = useState<boolean[]>([false, false, false, false, false]);
  const all = lit === 5;
  const downloadIcs = () => {
    const url = URL.createObjectURL(icsFile());
    const a = document.createElement('a');
    a.href = url;
    a.download = 'muhurtham.ics';
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <Chapter
      i={6}
      vh={330}
      className="over"
      onClick={(e) => {
        if (isControl(e.target)) return;
        const at = performance.now();
        // If the tap landed on a wick the 3D scene already lit it; otherwise light the next one.
        window.setTimeout(() => {
          if (rail.wickStamp < at - 80) useStore.getState().lightNextWick();
        }, 0);
      }}
    >
      <div className="at-top stack">
        <h2 className="title">Muhurtham</h2>
        <ul className="medallions">
          {wedding.ceremony.medallions.map((m, i) => {
            const shown = i < lit;
            return (
              <li key={m.label}>
                <button
                  className={`medallion ${shown ? 'shown' : ''}`}
                  disabled={!shown}
                  aria-label={shown ? `${m.label}: ${m.value}` : `${m.label}: light a wick to reveal`}
                  onClick={() => setFlipped((f) => f.map((v, k) => (k === i ? !v : v)))}
                >
                  <span>{shown ? (flipped[i] ? m.label : m.value) : '·'}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="at-bottom stack" aria-live="polite">
        {all ? (
          <>
            <Countdown />
            <div className="row">
              <a className="btn" href={googleCalendarUrl()} target="_blank" rel="noreferrer">
                Google Calendar
              </a>
              <button className="btn ghost" onClick={downloadIcs}>
                Download .ics
              </button>
            </div>
          </>
        ) : (
          <p className="lede">Light the five wicks — touch a flame, or tap anywhere. {lit} of 5 lit.</p>
        )}
      </div>
    </Chapter>
  );
}

/* ───────── 8. The Celebrations ───────── */

export function Celebrations() {
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // On narrow screens the most visible card tints the courtyard.
    const io = new IntersectionObserver(
      (entries) => {
        const best = entries.filter((e) => e.intersectionRatio > 0.75)[0];
        const tint = (best?.target as HTMLElement | undefined)?.dataset.tint;
        if (tint && row.current && row.current.scrollWidth > row.current.clientWidth) useStore.setState({ tint });
      },
      { root: row.current, threshold: [0.75] },
    );
    row.current?.querySelectorAll('.card').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return (
    <Chapter i={7} vh={300} className="over">
      <div className="at-top stack">
        <h2 className="title">The Celebrations</h2>
        <p className="lede">Turn a card for the venue and dress code.</p>
      </div>
      <div className="cards" ref={row} data-lenis-prevent-wheel>
        {wedding.celebrations.map((c) => {
          const back = !!flipped[c.id];
          return (
            <article
              key={c.id}
              className={`card ${back ? 'flipped' : ''}`}
              data-tint={c.tint}
              onPointerEnter={() => useStore.setState({ tint: c.tint })}
              onFocus={() => useStore.setState({ tint: c.tint })}
              onPointerMove={(e) => {
                if (e.pointerType !== 'mouse' || rail.reduced) return;
                const r = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 8}deg`);
                e.currentTarget.style.setProperty('--rx', `${-((e.clientY - r.top) / r.height - 0.5) * 6}deg`);
              }}
              onPointerLeave={(e) => {
                e.currentTarget.style.setProperty('--ry', '0deg');
                e.currentTarget.style.setProperty('--rx', '0deg');
              }}
            >
              <div className="card-inner">
                <div className="face front" aria-hidden={back}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.photo} alt="" />
                  <div className="card-body">
                    <h3>{c.title}</h3>
                    <p>{c.meaning}</p>
                    <p className="when">
                      {c.day}
                      <br />
                      {c.time}
                    </p>
                    <button className="link" tabIndex={back ? -1 : 0} onClick={() => setFlipped((f) => ({ ...f, [c.id]: true }))}>
                      Venue &amp; dress code
                    </button>
                  </div>
                </div>
                <div className="face back" aria-hidden={!back}>
                  <div className="card-body">
                    <h3>{c.title}</h3>
                    <p className="label">Venue</p>
                    <p>{c.venue}</p>
                    <p className="label">Dress code</p>
                    <p>{c.dress}</p>
                    <div className="swatches" aria-hidden="true">
                      {c.swatches.map((s) => (
                        <i key={s} style={{ background: s }} />
                      ))}
                    </div>
                    <button className="link" tabIndex={back ? 0 : -1} onClick={() => setFlipped((f) => ({ ...f, [c.id]: false }))}>
                      Back to the schedule
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </Chapter>
  );
}

/* ───────── 9. The Venue ───────── */

export function Venue() {
  const v = wedding.venue;
  const drag = useRef<{ id: number; x: number; angle: number } | null>(null);
  return (
    <Chapter i={8} vh={270} className="over venue">
      <div className="at-top stack">
        <h2 className="title">The Venue</h2>
      </div>
      <div
        className="turntable"
        data-ui
        onPointerDown={(e) => {
          drag.current = { id: e.pointerId, x: e.clientX, angle: rail.venueRot };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (d && d.id === e.pointerId) rail.venueRot = d.angle + (e.clientX - d.x) * 0.012;
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      >
        <div className="row">
          <button className="btn ghost round" aria-label="Rotate the model left" onClick={() => (rail.venueRot -= Math.PI / 4)}>
            ‹
          </button>
          <span className="hint">Drag to turn</span>
          <button className="btn ghost round" aria-label="Rotate the model right" onClick={() => (rail.venueRot += Math.PI / 4)}>
            ›
          </button>
        </div>
      </div>
      <div className="paper venue-card" data-lenis-prevent>
        <h3>{v.name}</h3>
        <address>
          {v.address.map((l) => (
            <span key={l}>{l}</span>
          ))}
        </address>
        <div className="row left">
          <a className="btn" href={v.mapUrl} target="_blank" rel="noreferrer">
            Directions
          </a>
          <a className="btn ghost dark" href={`tel:${v.phone}`}>
            Call
          </a>
          <a className="btn ghost dark" href={`https://wa.me/${v.whatsapp}`} target="_blank" rel="noreferrer">
            WhatsApp
          </a>
        </div>
        <p className="small">
          {v.contactName} · {v.phoneLabel}
        </p>
        {v.travel.length > 0 && (
          <details>
            <summary>Travel notes</summary>
            <ul>
              {v.travel.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </Chapter>
  );
}

/* ───────── 10. The Feast ───────── */

export function Feast() {
  const served = useStore((s) => s.served);
  const menu = wedding.feast;
  const done = served === menu.length;
  const last = served > 0 ? menu[served - 1] : null;
  return (
    <Chapter
      i={9}
      vh={270}
      className="over"
      onClick={(e) => {
        if (!isControl(e.target)) useStore.getState().serve();
      }}
    >
      <div className="at-top stack">
        <h2 className="title">The Feast</h2>
        <p className="lede">Tap the banana leaf to serve the next dish.</p>
      </div>
      <div className="at-bottom stack">
        <div className="glass status" role="status" aria-live="polite">
          {last ? (
            <>
              <p className="eyebrow">
                {served} of {menu.length}
              </p>
              <h3>{last.name}</h3>
              <p>{last.description}</p>
            </>
          ) : (
            <p>An empty leaf, waiting. Sappadu is served in order, from the top corner.</p>
          )}
        </div>
        {done ? (
          <button className="btn ghost" onClick={() => useStore.getState().clearLeaf()}>
            Clear the leaf
          </button>
        ) : (
          <button className="btn" onClick={() => useStore.getState().serve()}>
            Serve the next dish
          </button>
        )}
      </div>
    </Chapter>
  );
}

export const cssVar = (o: Record<string, string | number>) => o as CSSProperties;
