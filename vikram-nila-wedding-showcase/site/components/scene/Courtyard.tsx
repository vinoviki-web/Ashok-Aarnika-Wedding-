'use client';

import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { wedding } from '@/data/wedding';
import { storyX } from '@/lib/path';
import { inRange, lin, rail, storyPos, storyQ } from '@/lib/rail';
import { useStore } from '@/lib/store';
import { Feast } from './Feast';
import { Flame, Inst, Range, isUi, photoTexture, type Item } from './util';

const brass = { color: '#c9962a', roughness: 0.35, metalness: 0.45, emissive: '#3a2600' } as const;

/* ───────── 6. Our Story ───────── */

function Story() {
  const n = wedding.story.length;
  const textures = useMemo(() => wedding.story.map((m) => photoTexture(m.photo)), []);
  const frames = useRef<(THREE.Group | null)[]>([]);
  const sway = useRef(wedding.story.map(() => ({ a: 0, v: 0, kick: 0 })));
  const garland = useMemo<Item[]>(() => {
    const out: Item[] = [];
    const half = storyX(n - 1) + 4;
    for (let i = 0; i <= 150; i++) {
      const x = -half + (i / 150) * half * 2;
      const sag = Math.cos((x / 5) * Math.PI * 2) * 0.22;
      out.push({ p: [x, 6.75 + sag, -100], s: [0.19, 0.19, 0.19], c: i % 3 ? '#f39c12' : '#fff4d6' });
    }
    return out;
  }, [n]);

  useFrame((_, dt) => {
    const h = Math.min(dt, 0.05);
    sway.current.forEach((s, i) => {
      s.v += s.kick;
      s.kick = 0;
      s.v += (-22 * s.a - 1.4 * s.v) * h;
      s.a += s.v * h;
      if (frames.current[i]) frames.current[i]!.rotation.z = s.a;
    });
    const idx = Math.round(storyPos(storyQ(rail.p), n));
    if (inRange(5, 6) && idx !== useStore.getState().storyIndex) useStore.setState({ storyIndex: idx });
  });

  return (
    <group>
      <Inst items={garland} rough={0.9}>
        <sphereGeometry args={[1, 8, 6]} />
      </Inst>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (storyX(n - 1) + 4), 3.5, -100]}>
          <cylinderGeometry args={[0.16, 0.2, 7, 8]} />
          <meshStandardMaterial color="#6b4a2a" roughness={0.9} />
        </mesh>
      ))}
      {wedding.story.map((m, i) => {
        // Each frame takes the shape of its photograph, so nothing is cropped or stretched.
        const w = m.aspect >= 1 ? 3.4 : 3.5 * m.aspect;
        const h = m.aspect >= 1 ? 3.4 / m.aspect : 3.5;
        return (
          <group key={m.title} ref={(g) => void (frames.current[i] = g)} position={[storyX(i), 6.5, -100]}>
            {[-w * 0.36, w * 0.36].map((x) => (
              <mesh key={x} position={[x, -0.45, 0]}>
                <cylinderGeometry args={[0.015, 0.015, 0.9, 4]} />
                <meshStandardMaterial color="#5a4630" />
              </mesh>
            ))}
            <group position={[0, -0.9 - h / 2 - 0.17, 0]}>
              <mesh
                onPointerOver={(e) => {
                  if (!isUi(e) && inRange(5, 6) && !rail.reduced) sway.current[i].kick += 0.9;
                }}
                onClick={(e) => {
                  if (!isUi(e) && inRange(5, 6)) useStore.setState({ gallery: i });
                }}
              >
                <boxGeometry args={[w + 0.34, h + 0.34, 0.14]} />
                <meshStandardMaterial {...brass} />
              </mesh>
              <mesh position={[0, 0, 0.08]}>
                <planeGeometry args={[w, h]} />
                <meshBasicMaterial map={textures[i]} toneMapped={false} />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
}

/* ───────── 7. Muhurtham lamp ───────── */

const wickAngles = [-72, -36, 0, 36, 72].map((d) => (d * Math.PI) / 180);

function Kuthuvilakku() {
  const wicks = useStore((s) => s.wicks);
  const lit = wicks.filter(Boolean).length;
  useFrame(() => {
    // Scrolling through still lights the lamp: one wick at each step of the chapter.
    if (!inRange(6.05, 7)) return;
    const due = Math.floor(lin(rail.p, 6.3, 6.78) * 5 + 0.0001);
    const s = useStore.getState();
    if (s.wicks.filter(Boolean).length < due) s.lightNextWick();
  });
  const light = (i: number) => {
    if (!inRange(6.05, 6.95)) return;
    rail.wickStamp = performance.now();
    useStore.getState().lightWick(i);
  };
  return (
    <group position={[0, 0, -140]}>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[1.0, 1.35, 0.4, 24]} />
        <meshStandardMaterial {...brass} />
      </mesh>
      <mesh position={[0, 1.6, 0]}>
        <cylinderGeometry args={[0.12, 0.2, 2.5, 12]} />
        <meshStandardMaterial {...brass} />
      </mesh>
      {[0.9, 1.6, 2.3].map((y) => (
        <mesh key={y} position={[0, y, 0]} scale={[1, 0.6, 1]}>
          <sphereGeometry args={[0.3, 14, 10]} />
          <meshStandardMaterial {...brass} />
        </mesh>
      ))}
      <mesh position={[0, 2.95, 0]}>
        <cylinderGeometry args={[1.05, 0.45, 0.3, 24]} />
        <meshStandardMaterial {...brass} />
      </mesh>
      <mesh position={[0, 3.3, 0]}>
        <cylinderGeometry args={[0.1, 0.14, 0.5, 10]} />
        <meshStandardMaterial {...brass} />
      </mesh>
      <mesh position={[0, 3.85, 0]}>
        <coneGeometry args={[0.24, 0.7, 10]} />
        <meshStandardMaterial {...brass} />
      </mesh>
      {wickAngles.map((a, i) => {
        const p: [number, number, number] = [Math.sin(a) * 1.0, 3.14, Math.cos(a) * 1.0];
        return (
          <group key={i}>
            <Flame position={[p[0], p[1] + 0.2, p[2]]} size={1.5} lit={wicks[i]} />
            <mesh position={p} onPointerOver={(e) => !isUi(e) && light(i)} onClick={(e) => !isUi(e) && light(i)}>
              <sphereGeometry args={[0.42, 8, 6]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
          </group>
        );
      })}
      <pointLight position={[0, 3.6, 1.2]} color="#ffb060" intensity={8 + lit * 14} distance={30} decay={2} />
    </group>
  );
}

/* ───────── 8. Celebrations backdrop ───────── */

function Mandapam() {
  const tint = useRef<THREE.PointLight>(null!);
  const target = useMemo(() => new THREE.Color(), []);
  const { stone, bulbs } = useMemo(() => {
    const stone: Item[] = [
      { p: [0, 0.3, -176], s: [16, 0.6, 9], c: '#6f6258' },
      { p: [0, 6.4, -176], s: [16.6, 0.7, 9.6], c: '#5e5249' },
      { p: [0, 7.3, -176], s: [13, 1.1, 7], c: '#6f6258' },
    ];
    for (const x of [-7, -2.4, 2.4, 7]) for (const z of [-172.5, -179.5]) stone.push({ p: [x, 3.3, z], s: [0.8, 5.6, 0.8], c: '#85776a' });
    const bulbs: Item[] = [];
    for (let i = 0; i <= 90; i++) {
      const x = -8 + (i / 90) * 16;
      const sag = Math.abs(Math.sin((i / 90) * Math.PI * 3)) * 0.9;
      bulbs.push({ p: [x, 6 - sag, -171.4], s: [0.09, 0.09, 0.09], c: '#ffd27a' });
    }
    for (let i = 0; i < 26; i++) bulbs.push({ p: [-7.6 + i * 0.6, 0.72, -171.7], s: [0.07, 0.11, 0.07], c: '#ffb347' });
    return { stone, bulbs };
  }, []);
  useFrame(() => {
    tint.current.color.lerp(target.set(useStore.getState().tint), 0.05);
  });
  return (
    <group>
      <Inst items={stone} />
      <Inst items={bulbs} glow>
        <sphereGeometry args={[1, 8, 6]} />
      </Inst>
      <pointLight ref={tint} position={[0, 4.5, -166]} intensity={160} distance={45} decay={2} />
      <pointLight position={[0, 5, -176]} color="#ffbf70" intensity={50} distance={20} decay={2} />
    </group>
  );
}

/** Distant temple towers outside the walls, seen as silhouettes from the courtyards. */
function Silhouettes() {
  const items = useMemo(() => {
    const out: Item[] = [];
    for (const [x, z, k] of [
      [-52, -150, 1],
      [50, -205, 1.25],
      [-50, -300, 0.9],
      [54, -350, 1.1],
    ])
      for (let i = 0; i < 7; i++) out.push({ p: [x, (3 + i * 4.6) * k, z], s: [(14 - i * 1.7) * k, 4.6 * k, (9 - i * 1.1) * k], c: i % 2 ? '#5a6f8c' : '#667b96' });
    return out;
  }, []);
  return <Inst items={items} />;
}

/* ───────── 9. Venue diorama ───────── */

function Diorama() {
  const g = useRef<THREE.Group>(null!);
  const items = useMemo(() => {
    const out: Item[] = [
      { p: [0.9, 0.2, 0.2], s: [2.1, 0.16, 1.5], c: '#b9a88f' },
      { p: [0.9, 0.95, 0.2], s: [2.3, 0.14, 1.7], c: '#8d4a3a' },
      { p: [-0.2, 0.14, 1.5], s: [1.3, 0.04, 0.8], c: '#2f6f8f' },
    ];
    for (const x of [0.05, 1.75]) for (const z of [-0.4, 0.8]) out.push({ p: [x, 0.58, z], s: [0.12, 0.66, 0.12], c: '#d8c9ae' });
    const cols = ['#c56f62', '#4f9c92', '#d6ab4e', '#6386bf', '#c27f95'];
    for (let i = 0; i < 5; i++) out.push({ p: [-1.2, 0.4 + i * 0.42, -0.5], s: [1.2 - i * 0.18, 0.42, 0.8 - i * 0.12], c: cols[i] });
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      out.push({ p: [Math.cos(a) * 2.3, 0.3, Math.sin(a) * 2.3], s: [0.74, 0.34, 0.08], r: -a + Math.PI / 2, c: i % 2 ? '#b3352b' : '#f3e9d6' });
    }
    return out;
  }, []);
  useFrame((_, dt) => {
    g.current.rotation.y += (rail.venueRot - g.current.rotation.y) * Math.min(1, dt * 6);
  });
  return (
    <group position={[0, 0, -190]}>
      <mesh position={[0, 0.8, 0]}>
        <cylinderGeometry args={[2.3, 2.6, 1.6, 28]} />
        <meshStandardMaterial color="#75695e" roughness={0.9} />
      </mesh>
      <group ref={g} position={[0, 1.6, 0]}>
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[2.75, 2.75, 0.12, 40]} />
          <meshStandardMaterial {...brass} />
        </mesh>
        <Inst items={items} rough={0.7} />
        {[
          [1.9, 1.4],
          [-1.9, 0.9],
          [0.4, -1.8],
        ].map(([x, z], i) => (
          <group key={i} position={[x, 0.12, z]}>
            <mesh position={[0, 0.45, 0]}>
              <cylinderGeometry args={[0.03, 0.05, 0.9, 5]} />
              <meshStandardMaterial color="#8a7458" />
            </mesh>
            <mesh position={[0, 0.95, 0]} scale={[1, 0.45, 1]}>
              <sphereGeometry args={[0.32, 8, 6]} />
              <meshStandardMaterial color="#4c8a4a" />
            </mesh>
          </group>
        ))}
      </group>
      <pointLight position={[2.5, 6, 5]} color="#ffcf8f" intensity={150} distance={22} decay={2} />
      <Flame position={[-3.3, 0.5, 1.5]} size={1.6} />
      <Flame position={[3.3, 0.5, 1.5]} size={1.6} />
    </group>
  );
}

export function Courtyard() {
  return (
    <>
      <Range from={4.9} to={13.1}>
        <Silhouettes />
      </Range>
      <Range from={4.95} to={6.4}>
        <Story />
      </Range>
      <Range from={5.6} to={7.6}>
        <Kuthuvilakku />
      </Range>
      <Range from={6.4} to={8.4}>
        <Mandapam />
      </Range>
      <Range from={7.5} to={9.3}>
        <Diorama />
      </Range>
      <Range from={8.6} to={10.3}>
        <Feast />
      </Range>
    </>
  );
}
