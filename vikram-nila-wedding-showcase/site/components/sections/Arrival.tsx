'use client';

import { useEffect, useRef } from 'react';
import { wedding } from '@/data/wedding';
import { rail } from '@/lib/rail';
import { Chapter, isControl, reveal } from './Chapter';

const c = wedding.couple;

export function Opening() {
  return (
    <Chapter i={0} vh={170} className="dawn">
      <div className="center stack">
        <p className="tamil" lang="ta">
          {c.eyebrowTamil}
        </p>
        <p className="eyebrow">{c.eyebrow}</p>
        <h1 className="names">
          {c.first} <span className="amp">&amp;</span> {c.second}
        </h1>
        <p className="script">{c.welcome}</p>
        <p className="dateline">{wedding.ceremony.dateLine}</p>
        <button className="btn" onClick={() => rail.jump(1)}>
          Enter the temple
        </button>
        {wedding.draftNote && <p className="sample">{wedding.draftNote}</p>}
      </div>
    </Chapter>
  );
}

export function Gopuram() {
  return (
    <Chapter i={1} vh={230} className="over">
      <div className="at-top stack rv" style={reveal(0.55)}>
        <p className="eyebrow">{c.eyebrow}</p>
        <h2 className="names small">
          {c.first} <span className="amp">&amp;</span> {c.second}
        </h2>
      </div>
      <div className="at-bottom stack rv" style={reveal(0.62)}>
        <p className="script">{c.welcome}</p>
        <p className="dateline">{wedding.ceremony.dateLine}</p>
        <p className="cue">Scroll on</p>
      </div>
    </Chapter>
  );
}

export function Ascent() {
  return (
    <Chapter i={2} vh={260} className="over">
      <h2 className="sr">The ascent</h2>
      <div className="at-bottom lines">
        <p className="script big rv" style={reveal(0.12, 0.46)}>
          {wedding.ascent[0]}
        </p>
        <p className="script big rv" style={reveal(0.5, 0.86)}>
          {wedding.ascent[1]}
        </p>
      </div>
    </Chapter>
  );
}

export function Threshold() {
  return (
    <Chapter
      i={3}
      vh={260}
      className="over"
      onClick={(e) => {
        if (!isControl(e.target)) rail.kolam = Math.min(1, rail.kolam + 0.12);
      }}
    >
      <div className="at-top stack rv" style={reveal(0.04, 0.62)}>
        <h2 className="title">The Threshold</h2>
        <p className="lede">Trace the kolam with your finger, or tap the stone. Brush the bells as you pass.</p>
      </div>
      <div className="at-bottom stack rv" style={reveal(0.64, 0.92)}>
        <p className="script big">The doors open. Come in.</p>
      </div>
    </Chapter>
  );
}

export function PillarHall() {
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  useEffect(() => {
    const cb = () => panels.current.forEach((el, i) => el?.classList.toggle('open', rail.pull[i] > 0.6));
    rail.frame.add(cb);
    return () => void rail.frame.delete(cb);
  }, []);
  return (
    <Chapter i={4} vh={480} className="over">
      <div className="at-top stack rv" style={reveal(0.03, 0.36)}>
        <h2 className="title">The Pillar Hall</h2>
        <p className="lede">Move your pointer across the carvings as you walk the mandapam.</p>
      </div>

      <div className="olai rv" style={reveal(0.5, 0.74)}>
        {wedding.invitation.map((line) => (
          <p key={line}>{line}</p>
        ))}
        <p className="olai-names">
          {c.first} <span className="amp">&amp;</span> {c.second}
        </p>
        <p>{wedding.ceremony.dateLine}</p>
      </div>

      <div className="families">
        {wedding.families.map((f, i) => (
          <div key={f.side} ref={(el) => void (panels.current[i] = el)} className="family rv" style={reveal(0.8)}>
            <h3>{f.side}</h3>
            {f.lines.map((l) => (
              <p key={l}>{l}</p>
            ))}
            <p className="family-of">{f.of}</p>
          </div>
        ))}
      </div>
    </Chapter>
  );
}
