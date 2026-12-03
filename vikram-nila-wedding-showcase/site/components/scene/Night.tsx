'use client';

import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { wedding } from '@/data/wedding';
import { inRange, lin, rail } from '@/lib/rail';
import { useStore } from '@/lib/store';
import { Flame, Inst, Range, photoTexture, type Item } from './util';

const brass = { color: '#c9962a', roughness: 0.35, metalness: 0.45, emissive: '#3a2600' } as const;

/* ───────── 11. Temple tank and blessings ───────── */

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return ((h >>> 0) % 10000) / 10000;
};

function FloatingLamp({ id }: { id: string }) {
  const g = useRef<THREE.Group>(null!);
  const a = hash(id);
  const b = hash(id + 'z');
  useFrame(({ clock }) => {
    const t = rail.reduced ? 0 : clock.elapsedTime;
    g.current.position.set((a - 0.5) * 30 + Math.sin(t * 0.15 + a * 9) * 1.2, 0.1 + Math.sin(t * 1.3 + a * 20) * 0.03, -274 - b * 20);
  });
  return (
    <group ref={g}>
      <mesh>
        <cylinderGeometry args={[0.3, 0.16, 0.16, 10]} />
        <meshStandardMaterial color="#b5651d" roughness={0.8} emissive="#3a1a00" />
      </mesh>
      <Flame position={[0, 0.24, 0]} size={1.5} />
    </group>
  );
}

const P = 260;

/** Rice and petals scattered by taps and drags. */
function Petals() {
  const ref = useRef<THREE.InstancedMesh>(null!);
  const parts = useMemo(() => Array.from({ length: P }, () => ({ p: new THREE.Vector3(0, -99, 0), v: new THREE.Vector3(), life: 0, spin: 0 })), []);
  const next = useRef(0);
  const o = useMemo(() => new THREE.Object3D(), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  const colors = ['#fff6d6', '#f6c9d0', '#f39c12', '#fff6d6', '#e84a5f'];
  const done = useRef(false);
  useFrame(({ camera }, dt) => {
    if (!done.current) {
      const c = new THREE.Color();
      parts.forEach((_, i) => ref.current.setColorAt(i, c.set(colors[i % colors.length])));
      if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
      done.current = true;
    }
    while (rail.bursts.length) {
      const b = rail.bursts.shift()!;
      v.set(b.x, b.y, 0.5).unproject(camera).sub(camera.position).normalize();
      for (let k = 0; k < (rail.reduced ? 5 : 12); k++) {
        const q = parts[next.current++ % P];
        q.p.copy(camera.position).addScaledVector(v, 9);
        q.v.set((Math.random() - 0.5) * 3.2, 2 + Math.random() * 3, (Math.random() - 0.5) * 3.2);
        q.life = 2.2;
        q.spin = Math.random() * 6;
      }
    }
    const h = Math.min(dt, 0.05);
    parts.forEach((q, i) => {
      if (q.life > 0) {
        q.life -= h;
        q.v.y -= 6.5 * h;
        q.p.addScaledVector(q.v, h);
        o.position.copy(q.p);
        o.rotation.set(q.spin + q.life * 3, q.spin, q.life * 2);
        o.scale.setScalar(Math.min(1, q.life * 2));
      } else o.scale.setScalar(0);
      o.updateMatrix();
      ref.current.setMatrixAt(i, o.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, P]} frustumCulled={false}>
      <boxGeometry args={[0.16, 0.02, 0.09]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  );
}

const ambientLamps = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'];

function Tank() {
  const lamps = useStore((s) => s.lamps);
  const photo = useMemo(() => photoTexture(wedding.couple.photo), []);
  const items = useMemo<Item[]>(() => {
    const out: Item[] = [];
    for (let k = 0; k < 3; k++) {
      const w = 46 + k * 2.4;
      const d = 30 + k * 2.4;
      const y = 0.15 + k * 0.3;
      out.push({ p: [0, y, -284 + d / 2], s: [w, 0.3, 1.2], c: '#756a5f' });
      out.push({ p: [0, y, -284 - d / 2], s: [w, 0.3, 1.2], c: '#756a5f' });
      out.push({ p: [-w / 2, y, -284], s: [1.2, 0.3, d], c: '#756a5f' });
      out.push({ p: [w / 2, y, -284], s: [1.2, 0.3, d], c: '#756a5f' });
    }
    out.push({ p: [0, 0.6, -303.5], s: [10, 1.2, 6], c: '#6f6258' });
    for (const x of [-3.6, 3.6]) for (const z of [-301.6, -305.4]) out.push({ p: [x, 3.6, z], s: [0.8, 4.8, 0.8], c: '#85776a' });
    out.push({ p: [0, 6.3, -303.5], s: [9.4, 0.7, 5.6], c: '#5e5249' });
    out.push({ p: [0, 7.2, -303.5], s: [6.6, 1.1, 3.8], c: '#6f6258' });
    return out;
  }, []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.05, -284]}>
        <planeGeometry args={[46, 30]} />
        <meshStandardMaterial color="#0e2244" roughness={0.12} metalness={0.5} emissive="#050d1f" />
      </mesh>
      <Inst items={items} />
      <mesh position={[0, 3.55, -303.2]}>
        <boxGeometry args={[4.1 * wedding.couple.photoAspect + 0.36, 4.46, 0.16]} />
        <meshStandardMaterial {...brass} />
      </mesh>
      <mesh position={[0, 3.55, -303.1]}>
        <planeGeometry args={[4.1 * wedding.couple.photoAspect, 4.1]} />
        <meshBasicMaterial map={photo} toneMapped={false} />
      </mesh>
      <pointLight position={[0, 4.5, -299]} color="#ffbf70" intensity={120} distance={30} decay={2} />
      <pointLight position={[0, 6, -272]} color="#9fb4ff" intensity={30} distance={40} decay={2} />
      {ambientLamps.map((id) => (
        <FloatingLamp key={id} id={id} />
      ))}
      {lamps.slice(-24).map((l) => (
        <FloatingLamp key={l.id} id={l.id} />
      ))}
      <Petals />
    </group>
  );
}

/* ───────── 12. A thousand lamps ───────── */

const SIDE = 31;
const N = SIDE * SIDE;
const FIRST: [number, number] = [0, -323];
const SPEED = 9;

function ThousandLamps() {
  const bowls = useRef<THREE.InstancedMesh>(null!);
  const flames = useRef<THREE.InstancedMesh>(null!);
  const glow = useRef<THREE.PointLight>(null!);
  const lamps = useMemo(() => {
    const out = [{ x: FIRST[0], z: FIRST[1], at: 0, s: 1.8, w: 0 }];
    for (let i = 0; i < SIDE; i++)
      for (let j = 0; j < SIDE; j++) {
        const x = (i - (SIDE - 1) / 2) * 1.45 + (Math.random() - 0.5) * 0.5;
        const z = -346 + (j - (SIDE - 1) / 2) * 1.45 + (Math.random() - 0.5) * 0.5;
        out.push({ x, z, at: Math.hypot(x - FIRST[0], z - FIRST[1]) / SPEED, s: 1, w: Math.random() * 9 });
      }
    return out;
  }, []);
  const maxT = useMemo(() => Math.max(...lamps.map((l) => l.at)), [lamps]);
  const o = useMemo(() => new THREE.Object3D(), []);
  const st = useRef({ entered: -1, set: false });

  useFrame(({ clock }) => {
    const now = clock.elapsedTime;
    if (!st.current.set) {
      lamps.forEach((l, i) => {
        o.position.set(l.x, 0.08 * l.s, l.z);
        o.rotation.set(0, 0, 0);
        o.scale.setScalar(l.s);
        o.updateMatrix();
        bowls.current.setMatrixAt(i, o.matrix);
      });
      bowls.current.instanceMatrix.needsUpdate = true;
      st.current.set = true;
    }
    if (!inRange(10.9, 12.1)) return;
    if (st.current.entered < 0 && rail.p >= 11.05) st.current.entered = now;
    // One wave only: a tap, a short wait or continued scrolling can each start it, never restart it.
    if (rail.waveStart < 0 && (rail.p >= 11.34 || (st.current.entered >= 0 && now - st.current.entered > 7))) rail.waveStart = performance.now();
    const elapsed = rail.waveStart < 0 ? 0 : (performance.now() - rail.waveStart) / 1000;
    const wave = rail.reduced && rail.waveStart >= 0 ? maxT + 1 : Math.max(elapsed, lin(rail.p, 11.34, 11.62) * (maxT + 0.5));
    lamps.forEach((l, i) => {
      const lit = rail.waveStart >= 0 && wave >= l.at ? Math.min(1, (wave - l.at) * 4) : 0;
      const f = rail.reduced ? 1 : 1 + Math.sin(now * 8 + l.w) * 0.14;
      o.position.set(l.x, 0.24 * l.s, l.z);
      o.scale.set(0.085 * l.s * lit, 0.2 * l.s * lit * f, 0.085 * l.s * lit);
      o.updateMatrix();
      flames.current.setMatrixAt(i + 0, o.matrix);
    });
    flames.current.instanceMatrix.needsUpdate = true;
    glow.current.intensity = 20 + Math.min(1, wave / maxT) * (rail.waveStart >= 0 ? 380 : 0);
    if (wave > maxT + 0.4 && !useStore.getState().lampsDone) useStore.setState({ lampsDone: true });
  });

  return (
    <group>
      <instancedMesh ref={bowls} args={[undefined, undefined, N + 1]} frustumCulled={false}>
        <cylinderGeometry args={[0.2, 0.1, 0.14, 8]} />
        <meshStandardMaterial color="#a8591c" roughness={0.8} emissive="#2a1200" />
      </instancedMesh>
      <instancedMesh ref={flames} args={[undefined, undefined, N + 1]} frustumCulled={false}>
        <sphereGeometry args={[1, 6, 5]} />
        <meshBasicMaterial color="#ffb84d" toneMapped={false} />
      </instancedMesh>
      <pointLight ref={glow} position={[0, 9, -344]} color="#ff9d45" intensity={20} distance={70} decay={2} />
    </group>
  );
}

export function Night() {
  return (
    <>
      <Range from={9.5} to={11.5}>
        <Tank />
      </Range>
      <Range from={10.5} to={12.1}>
        <ThousandLamps />
      </Range>
    </>
  );
}
