'use client';

import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import * as THREE from 'three';
import { rail } from '@/lib/rail';

export type V3 = [number, number, number];

/** Shows its children only while the journey is between two rail positions. */
export function Range({ from, to, children }: { from: number; to: number; children: ReactNode }) {
  const g = useRef<THREE.Group>(null!);
  useFrame(() => {
    g.current.visible = rail.p >= from && rail.p <= to;
  });
  return (
    <group ref={g} visible={false}>
      {children}
    </group>
  );
}

/** True when the pointer event started on a page control, so the 3D scene should ignore it. */
export const isUi = (e: ThreeEvent<PointerEvent | MouseEvent>) =>
  !!(e.nativeEvent.target as HTMLElement | null)?.closest?.('button,a,input,textarea,select,label,summary,dialog,[data-ui]');

export type Item = { p: V3; s: V3; c?: string; r?: number };

/** Many copies of one shape drawn in a single call (instancing). Default shape is a box. */
export function Inst({
  items,
  children,
  rough = 0.85,
  metal = 0,
  glow = false,
}: {
  items: Item[];
  children?: ReactNode;
  rough?: number;
  metal?: number;
  glow?: boolean;
}) {
  const ref = useRef<THREE.InstancedMesh>(null!);
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    items.forEach((it, i) => {
      o.position.set(...it.p);
      o.scale.set(...it.s);
      o.rotation.set(0, it.r ?? 0, 0);
      o.updateMatrix();
      ref.current.setMatrixAt(i, o.matrix);
      ref.current.setColorAt(i, c.set(it.c ?? '#ffffff'));
    });
    ref.current.instanceMatrix.needsUpdate = true;
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
  }, [items]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]} frustumCulled={false}>
      {children ?? <boxGeometry />}
      {glow ? <meshBasicMaterial toneMapped={false} /> : <meshStandardMaterial roughness={rough} metalness={metal} />}
    </instancedMesh>
  );
}

/** A small flickering oil-lamp flame. */
export function Flame({ position, size = 1, lit = true }: { position: V3; size?: number; lit?: boolean }) {
  const ref = useRef<THREE.Mesh>(null!);
  const seed = useMemo(() => Math.random() * 10, []);
  const cur = useRef(0);
  useFrame(({ clock }, dt) => {
    cur.current += ((lit ? 1 : 0) - cur.current) * Math.min(1, dt * 6);
    const f = rail.reduced ? 1 : 1 + Math.sin(clock.elapsedTime * 9 + seed) * 0.12;
    const s = cur.current * size;
    ref.current.scale.set(s * 0.1, s * 0.22 * f, s * 0.1);
    ref.current.visible = s > 0.01;
  });
  return (
    <mesh ref={ref} position={position}>
      <sphereGeometry args={[1, 10, 8]} />
      <meshBasicMaterial color="#ffb84d" toneMapped={false} />
    </mesh>
  );
}

export function stripeTexture(repeat: number) {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 8;
  const g = c.getContext('2d')!;
  g.fillStyle = '#f3e9d6';
  g.fillRect(0, 0, 64, 8);
  g.fillStyle = '#b3352b';
  g.fillRect(0, 0, 32, 8);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, 1);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function pavingTexture(rx: number, ry: number, base: string, line: string) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  g.fillStyle = base;
  g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 300; i++) {
    g.fillStyle = `rgba(0,0,0,${Math.random() * 0.05})`;
    g.fillRect(Math.random() * 128, Math.random() * 128, 6, 6);
  }
  g.strokeStyle = line;
  g.lineWidth = 2;
  g.strokeRect(1, 1, 126, 126);
  g.beginPath();
  g.moveTo(64, 0);
  g.lineTo(64, 64);
  g.moveTo(0, 64);
  g.lineTo(128, 64);
  g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function photoTexture(url: string) {
  const t = new THREE.TextureLoader().load(url);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
