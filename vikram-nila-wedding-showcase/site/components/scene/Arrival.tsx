'use client';

import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { chime } from '@/lib/audio';
import { inRange, lin, rail, smooth } from '@/lib/rail';
import { Inst, Range, isUi, type Item } from './util';

/* ───────── 1. Lantern opening ───────── */

function Lanterns() {
  const body = useRef<THREE.InstancedMesh>(null!);
  const halo = useRef<THREE.InstancedMesh>(null!);
  const N = 80;
  const seeds = useMemo(
    () =>
      Array.from({ length: N }, () => ({
        x: (Math.random() - 0.5) * 80,
        z: -6 + Math.random() * 50,
        y: Math.random() * 60,
        v: 0.5 + Math.random() * 0.9,
        s: 0.6 + Math.random() * 0.7,
        w: Math.random() * 6,
      })),
    [],
  );
  useLayoutEffect(() => {
    const c = new THREE.Color();
    seeds.forEach((_, i) => body.current.setColorAt(i, c.setHSL(0.07 + Math.random() * 0.05, 1, 0.62 + Math.random() * 0.12)));
    if (body.current.instanceColor) body.current.instanceColor.needsUpdate = true;
  }, [seeds]);
  const o = useMemo(() => new THREE.Object3D(), []);
  useFrame(({ clock }) => {
    const t = rail.reduced ? 0 : clock.elapsedTime;
    seeds.forEach((s, i) => {
      const y = 68 + ((s.y + t * s.v) % 60);
      o.position.set(s.x + Math.sin(t * 0.3 + s.w) * 1.2, y, s.z);
      o.rotation.set(0, s.w, Math.sin(t * 0.5 + s.w) * 0.08);
      o.scale.setScalar(s.s);
      o.updateMatrix();
      body.current.setMatrixAt(i, o.matrix);
      o.scale.setScalar(s.s * 1.5);
      o.updateMatrix();
      halo.current.setMatrixAt(i, o.matrix);
    });
    body.current.instanceMatrix.needsUpdate = true;
    halo.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <instancedMesh ref={body} args={[undefined, undefined, N]} frustumCulled={false}>
        <cylinderGeometry args={[0.62, 0.42, 1.25, 10]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={halo} args={[undefined, undefined, N]} frustumCulled={false}>
        <sphereGeometry args={[0.7, 10, 8]} />
        <meshBasicMaterial color="#ffb060" transparent opacity={0.1} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

function Clouds() {
  const items = useMemo<Item[]>(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        p: [(Math.random() - 0.5) * 150, 62 + Math.random() * 22, -30 + Math.random() * 70],
        s: [16 + Math.random() * 18, 3 + Math.random() * 3, 9 + Math.random() * 8],
        r: i,
      })),
    [],
  );
  const ref = useRef<THREE.InstancedMesh>(null!);
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    items.forEach((it, i) => {
      o.position.set(...it.p);
      o.scale.set(...it.s);
      o.updateMatrix();
      ref.current.setMatrixAt(i, o.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  }, [items]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]} frustumCulled={false}>
      <sphereGeometry args={[1, 16, 10]} />
      <meshBasicMaterial color="#fff6ec" transparent opacity={0.5} depthWrite={false} />
    </instancedMesh>
  );
}

/* ───────── 2–3. Gopuram ───────── */

const TIERS = 12;
const BASE_H = 8;
const TIER_H = 3;
const TOP = BASE_H + TIERS * TIER_H;
// Painted-stucco colours of a South Indian temple tower: soft blues, pinks, greens and cream.
const tierColors = ['#7fa6c8', '#d7909c', '#86b7a4', '#dfc27c'];
const figureColors = ['#e86a7a', '#3f9aa8', '#f2b25c', '#5b7fc2', '#f3e2b0', '#fbf4e2', '#d778a4', '#58a86a', '#c7534a', '#8fc0de'];
const tierW = (i: number) => 19 - i * (13 / (TIERS - 1));
const tierD = (i: number) => 10 - i * (6.6 / (TIERS - 1));

function Gopuram() {
  const { body, figures, kalasams } = useMemo(() => {
    const body: Item[] = [];
    const figures: Item[] = [];
    let k = 0;
    const pick = () => figureColors[(k++ * 7 + 3) % figureColors.length];
    for (let i = 0; i < TIERS; i++) {
      const w = tierW(i);
      const d = tierD(i);
      const y = BASE_H + i * TIER_H;
      body.push({ p: [0, y + (TIER_H - 0.45) / 2, 0], s: [w, TIER_H - 0.45, d], c: tierColors[i % tierColors.length] });
      // cornice: a dark band, a cream ledge and a thin gold lip
      body.push({ p: [0, y + TIER_H - 0.4, 0], s: [w + 0.5, 0.14, d + 0.5], c: '#8c3b34' });
      body.push({ p: [0, y + TIER_H - 0.2, 0], s: [w + 1.0, 0.3, d + 1.0], c: '#f4e8cc' });
      body.push({ p: [0, y + TIER_H - 0.02, 0], s: [w + 0.7, 0.08, d + 0.7], c: '#e0b04a' });

      const n = Math.max(6, Math.round(w / 0.62));
      for (const side of [1, -1]) {
        const z = side * (d / 2 + 0.1);
        for (let j = 0; j < n; j++) {
          const x = (j / (n - 1) - 0.5) * (w - 0.7);
          if (Math.abs(x) < 1.05) continue; // leave the central opening clear
          // lower row: pilasters and niches; upper row: the painted figures
          figures.push({ p: [x, y + 0.62, z], s: [0.2, 1.15, 0.22], c: j % 2 ? '#f6ecd2' : '#e9d6a8' });
          figures.push({ p: [x + 0.3, y + 0.55, z + side * 0.04], s: [0.3, 0.8 + (j % 3) * 0.14, 0.26], c: pick() });
          figures.push({ p: [x + 0.3, y + 1.68, z], s: [0.34, 0.74 + ((j + i) % 3) * 0.12, 0.3], c: pick() });
          figures.push({ p: [x + 0.3, y + 2.2 + ((j + i) % 3) * 0.06, z], s: [0.2, 0.2, 0.22], c: '#f6dcc0' });
        }
        // the stepped opening at the centre of every tier, with a gold arch above it
        figures.push({ p: [0, y + 1.05, z + side * 0.05], s: [1.5, 2.0, 0.3], c: '#24130d' });
        figures.push({ p: [0, y + 2.15, z + side * 0.1], s: [1.9, 0.26, 0.36], c: '#e0b04a' });
        figures.push({ p: [-0.95, y + 1.05, z + side * 0.1], s: [0.22, 2.1, 0.36], c: '#f6ecd2' });
        figures.push({ p: [0.95, y + 1.05, z + side * 0.1], s: [0.22, 2.1, 0.36], c: '#f6ecd2' });
      }
      // the narrow sides, seen as the camera climbs past
      const m = Math.max(3, Math.round(d / 0.9));
      for (const side of [1, -1])
        for (let j = 0; j < m; j++) {
          const z = (j / (m - 1) - 0.5) * (d - 0.8);
          figures.push({ p: [side * (w / 2 + 0.1), y + 0.75, z], s: [0.24, 1.3, 0.34], c: pick() });
          figures.push({ p: [side * (w / 2 + 0.1), y + 1.85, z], s: [0.26, 0.7, 0.3], c: pick() });
        }
    }
    // sandstone base: mouldings, pilasters and a band of colour under the first tier
    for (const [y, h, grow, c] of [
      [0.5, 1.0, 0.9, '#8d8072'],
      [1.3, 0.35, 0.5, '#b3a595'],
      [5.9, 0.4, 0.5, '#b3a595'],
      [7.5, 1.0, 0.7, '#c9b28a'],
    ] as [number, number, number, string][])
      for (const x of [-6.75, 6.75]) body.push({ p: [x, y, 0], s: [8.5 + grow, h, 12 + grow], c });
    for (let j = 0; j < 7; j++)
      for (const s of [-1, 1]) {
        figures.push({ p: [s * (3.2 + j * 1.25), 3.6, 6.12], s: [0.42, 4.2, 0.3], c: '#b3a595' });
        figures.push({ p: [s * (3.2 + j * 1.25), 5.5, 6.16], s: [0.62, 0.3, 0.36], c: '#c9b28a' });
      }
    const kalasams: Item[] = Array.from({ length: 9 }, (_, j) => ({ p: [(j - 4) * 0.62, TOP + 3.75, 0], s: [0.36, 1.25, 0.36], c: '#f2c14e' }));
    return { body, figures, kalasams };
  }, []);
  const wTop = tierW(TIERS - 1);

  return (
    <group>
      {/* stone base with the doorway left open */}
      {[-6.5, 6.5].map((x) => (
        <mesh key={x} position={[x, BASE_H / 2, 0]}>
          <boxGeometry args={[9, BASE_H, 12]} />
          <meshStandardMaterial color="#a39686" roughness={0.95} />
        </mesh>
      ))}
      <mesh position={[0, 7, 0]}>
        <boxGeometry args={[4, 2, 12]} />
        <meshStandardMaterial color="#978a7b" roughness={0.95} />
      </mesh>
      <Inst
        items={[
          { p: [-2.25, 3, 6.05], s: [0.5, 6, 0.3], c: '#d9a441' },
          { p: [2.25, 3, 6.05], s: [0.5, 6, 0.3], c: '#d9a441' },
          { p: [0, 6.25, 6.05], s: [5, 0.5, 0.3], c: '#d9a441' },
        ]}
        rough={0.5}
      />
      <Inst items={body} />
      <Inst items={figures} rough={0.7} />
      {/* barrel roof with horseshoe gables at both ends */}
      <mesh position={[0, TOP + 1.5, 0]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[1.8, 1.8, wTop + 0.6, 22]} />
        <meshStandardMaterial color="#c9704f" roughness={0.7} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (wTop / 2 + 0.36), TOP + 1.5, 0]} rotation-z={Math.PI / 2}>
          <mesh>
            <cylinderGeometry args={[2.25, 2.25, 0.3, 22]} />
            <meshStandardMaterial color="#e0b04a" roughness={0.45} metalness={0.3} />
          </mesh>
          <mesh position={[0, -s * 0.12, 0]}>
            <cylinderGeometry args={[1.5, 1.5, 0.3, 22]} />
            <meshStandardMaterial color="#3f9aa8" roughness={0.6} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, TOP + 3.15, 0]}>
        <boxGeometry args={[wTop + 0.2, 0.3, 0.8]} />
        <meshStandardMaterial color="#f4e8cc" roughness={0.8} />
      </mesh>
      <Inst items={kalasams} rough={0.3} metal={0.4}>
        <coneGeometry args={[0.6, 1, 10]} />
      </Inst>
    </group>
  );
}

function Doors() {
  const l = useRef<THREE.Group>(null!);
  const r = useRef<THREE.Group>(null!);
  useFrame(() => {
    const a = smooth(lin(rail.p, 3.55, 3.92)) * 1.85;
    l.current.rotation.y = a;
    r.current.rotation.y = -a;
  });
  const leaf = (dir: number) => (
    <group position={[dir, 3, 0]}>
      <mesh>
        <boxGeometry args={[2, 6, 0.25]} />
        <meshStandardMaterial color="#5b3418" roughness={0.75} />
      </mesh>
      {[-2, 0, 2].map((y) => (
        <mesh key={y} position={[0, y, 0.14]}>
          <boxGeometry args={[1.9, 0.18, 0.06]} />
          <meshStandardMaterial color="#d9a441" roughness={0.4} metalness={0.4} />
        </mesh>
      ))}
    </group>
  );
  return (
    <group>
      <group ref={l} position={[-2, 0, 5.9]}>
        {leaf(1)}
      </group>
      <group ref={r} position={[2, 0, 5.9]}>
        {leaf(-1)}
      </group>
    </group>
  );
}

const notes = [523, 587, 659, 784, 880];

function Bells() {
  const refs = useRef<(THREE.Group | null)[]>([]);
  const state = useRef(notes.map(() => ({ a: 0, v: 0 })));
  useFrame((_, dt) => {
    const h = Math.min(dt, 0.05);
    state.current.forEach((s, i) => {
      s.v += rail.bells[i];
      rail.bells[i] = 0;
      s.v += (-38 * s.a - 1.6 * s.v) * h;
      s.a += s.v * h;
      const g = refs.current[i];
      if (g) g.rotation.z = s.a;
    });
  });
  const ring = (i: number) => {
    if (!inRange(2.9, 4)) return;
    rail.bells[i] += rail.reduced ? 0.6 : 2.4;
    chime(notes[i]);
  };
  return (
    <group position={[0, 6, 6.5]}>
      {notes.map((_, i) => (
        <group key={i} ref={(g) => void (refs.current[i] = g)} position={[(i - 2) * 0.8, 0, 0]}>
          <mesh position={[0, -0.3, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 0.6, 5]} />
            <meshStandardMaterial color="#3a2a1a" />
          </mesh>
          <mesh
            position={[0, -0.78, 0]}
            onPointerOver={(e) => !isUi(e) && ring(i)}
            onClick={(e) => !isUi(e) && ring(i)}
          >
            <cylinderGeometry args={[0.08, 0.24, 0.4, 12]} />
            <meshStandardMaterial color="#d9a441" roughness={0.35} metalness={0.5} emissive="#3a2600" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ───────── 4. Threshold kolam ───────── */

const KOLAM_SCALE = 0.8;
const RADIAL = 5;

/**
 * A sikku kolam on a 1-3-5-7-5-3-1 dot grid: unbroken lines that weave between the dots
 * and loop around the ones on the edge. Built on a square lattice and then turned 45°.
 */
function kolamCurves() {
  type P = [number, number];
  const line = (x0: number, z0: number, x1: number, z1: number): P[] => Array.from({ length: 13 }, (_, i) => [x0 + ((x1 - x0) * i) / 12, z0 + ((z1 - z0) * i) / 12]);
  const arc = (cx: number, cz: number, a0: number, a1: number): P[] =>
    Array.from({ length: 19 }, (_, i) => {
      const a = a0 + ((a1 - a0) * i) / 18;
      return [cx + Math.cos(a) * 0.5, cz + Math.sin(a) * 0.5];
    });
  const H = Math.PI / 2;
  const loops: P[][] = [];
  // four long loops, each wrapping one edge dot at either end
  for (const a of [-1.5, 0.5]) {
    const along = [...line(a, -3, a, 3), ...arc(a + 0.5, 3, Math.PI, 0), ...line(a + 1, 3, a + 1, -3), ...arc(a + 0.5, -3, 0, -Math.PI)];
    loops.push(along, along.map(([x, z]) => [z, x] as P));
  }
  // the outer line, with a teardrop around each of the four corner dots
  loops.push([
    ...line(2.5, -3, 2.5, 3),
    ...arc(3, 3, Math.PI, -H),
    ...line(3, 2.5, -3, 2.5),
    ...arc(-3, 3, -H, -2 * Math.PI),
    ...line(-2.5, 3, -2.5, -3),
    ...arc(-3, -3, 0, -3 * H),
    ...line(-3, -2.5, 3, -2.5),
    ...arc(3, -3, H, -Math.PI),
  ]);
  return loops.map((pts) => {
    const v: THREE.Vector3[] = [];
    pts.forEach(([x, z]) => {
      const last = v[v.length - 1];
      if (!last || Math.hypot(last.x - x, last.z - z) > 1e-3) v.push(new THREE.Vector3(x, 0, z));
    });
    if (v[0].distanceTo(v[v.length - 1]) < 1e-3) v.pop();
    const curve = new THREE.CatmullRomCurve3(v, true);
    const seg = Math.round(curve.getLength() * 14);
    return { geo: new THREE.TubeGeometry(curve, seg, 0.062, RADIAL, true), seg };
  });
}

function Kolam() {
  // The lines and their drawing order are baked once; each frame only changes how much is shown.
  const curves = useMemo(kolamCurves, []);
  const total = useMemo(() => curves.reduce((n, c) => n + c.seg, 0), [curves]);
  const dots = useMemo<Item[]>(() => {
    const out: Item[] = [];
    for (let u = -3; u <= 3; u++) for (let v = -3; v <= 3; v++) if ((u + v) % 2 === 0) out.push({ p: [u, 0.01, v], s: [0.11, 0.012, 0.11] });
    return out;
  }, []);
  useFrame(() => {
    rail.kolam = Math.max(rail.kolam, lin(rail.p, 3.05, 3.55));
    let left = rail.kolam * total;
    curves.forEach((c) => {
      c.geo.setDrawRange(0, Math.floor(Math.min(c.seg, Math.max(0, left))) * RADIAL * 6);
      left -= c.seg;
    });
  });
  const trace = (step: number) => {
    if (inRange(3, 3.75)) rail.kolam = Math.min(1, rail.kolam + step);
  };
  return (
    <group position={[0, 0.06, 12.5]}>
      <group rotation-y={Math.PI / 4} scale={KOLAM_SCALE}>
        {curves.map((c, i) => (
          <mesh key={i} geometry={c.geo}>
            <meshBasicMaterial color="#fffaf0" />
          </mesh>
        ))}
        <Inst items={dots} glow>
          <cylinderGeometry args={[1, 1, 1, 12]} />
        </Inst>
      </group>
      <mesh rotation-x={-Math.PI / 2} onPointerMove={(e) => !isUi(e) && trace(0.006)}>
        <circleGeometry args={[4.6, 24]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

/* ───────── Palms ───────── */

function Palm({ x, z, h, lean }: { x: number; z: number; h: number; lean: number }) {
  return (
    <group position={[x, 0, z]} rotation-z={lean}>
      <mesh position={[0, h / 2, 0]}>
        <cylinderGeometry args={[0.22, 0.42, h, 7]} />
        <meshStandardMaterial color="#8a7458" roughness={1} />
      </mesh>
      {Array.from({ length: 9 }, (_, i) => (
        <group key={i} position={[0, h, 0]} rotation-y={(i / 9) * Math.PI * 2}>
          <mesh position={[2.9, -0.9 - (i % 2) * 0.5, 0]} rotation-z={-(Math.PI / 2 + 0.3 + (i % 2) * 0.25)} scale={[1, 1, 0.12]}>
            <coneGeometry args={[0.95, 6.4, 5]} />
            <meshStandardMaterial color={i % 2 ? '#4c8a4a' : '#5d9a52'} roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

const palms = [
  [-15, 20, 15, 0.08],
  [-24, 30, 19, -0.05],
  [-31, 14, 14, 0.1],
  [-20, 46, 17, 0.04],
  [16, 22, 16, -0.08],
  [25, 32, 20, 0.05],
  [31, 13, 13, -0.1],
  [21, 47, 17, -0.03],
];

export function Arrival() {
  return (
    <>
      <Range from={-1} to={1.75}>
        <Lanterns />
        <Clouds />
      </Range>
      <Range from={0.4} to={4.4}>
        <Gopuram />
        <Doors />
        <Bells />
        <Kolam />
        {palms.map(([x, z, h, lean], i) => (
          <Palm key={i} x={x} z={z} h={h} lean={lean} />
        ))}
      </Range>
    </>
  );
}
