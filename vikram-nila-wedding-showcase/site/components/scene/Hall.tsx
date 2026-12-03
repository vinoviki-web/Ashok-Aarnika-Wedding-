'use client';

import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { inRange, lin, rail, smooth } from '@/lib/rail';
import { Flame, Inst, Range, isUi, type Item } from './util';

const ROWS = 10;
const pillarZ = (k: number) => -10 - k * 6;

function Shell() {
  const items = useMemo(() => {
    const stone: Item[] = [
      { p: [0, 7.25, -38], s: [15.2, 0.5, 65], c: '#4a4038' },
      { p: [-7.3, 3.5, -38], s: [0.6, 7, 65], c: '#6a5d50' },
      { p: [7.3, 3.5, -38], s: [0.6, 7, 65], c: '#6a5d50' },
      { p: [-4.5, 3.5, -70], s: [5, 7, 0.8], c: '#6a5d50' },
      { p: [4.5, 3.5, -70], s: [5, 7, 0.8], c: '#6a5d50' },
      { p: [0, 6.2, -70], s: [4, 1.6, 0.8], c: '#6a5d50' },
      { p: [0, 0.75, -60], s: [1.8, 1.5, 1.3], c: '#7b6c5c' },
    ];
    for (let k = 0; k < ROWS; k++)
      for (const s of [-1, 1]) {
        const x = s * 4.3;
        const z = pillarZ(k);
        stone.push({ p: [x, 0.4, z], s: [1.4, 0.8, 1.4], c: '#75675a' });
        stone.push({ p: [x, 3.1, z], s: [0.95, 4.6, 0.95], c: '#8a7b6b' });
        stone.push({ p: [x, 1.7, z], s: [1.15, 0.35, 1.15], c: '#9a8a78' });
        stone.push({ p: [x, 4.4, z], s: [1.15, 0.35, 1.15], c: '#9a8a78' });
        stone.push({ p: [x, 5.75, z], s: [1.7, 0.7, 1.7], c: '#75675a' });
        stone.push({ p: [x - s * 0.5, 6.4, z], s: [2.6, 0.5, 1.1], c: '#6d5f52' });
        // relief panel on the wall between the piers
        stone.push({ p: [s * 6.92, 3.3, z + 3], s: [0.2, 3, 3.6], c: '#9c8a74' });
        stone.push({ p: [s * 6.8, 3.3, z + 3], s: [0.2, 1.8, 1.1], c: '#b39f84' });
      }
    return stone;
  }, []);
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.03, -38]}>
        <planeGeometry args={[14, 65]} />
        <meshStandardMaterial color="#3d352f" roughness={0.45} />
      </mesh>
      <Inst items={items} rough={0.8} />
    </>
  );
}

function Shafts() {
  return (
    <>
      {Array.from({ length: 5 }, (_, i) => (
        <mesh key={i} position={[2.4, 3.6, -15 - i * 10]} rotation={[0, 0, 0.55]}>
          <planeGeometry args={[2.6, 11]} />
          <meshBasicMaterial color="#ffd9a0" transparent opacity={0.09} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} fog={false} />
        </mesh>
      ))}
    </>
  );
}

function AisleLamps() {
  const refs = useRef<(THREE.Group | null)[]>([]);
  const lamps = useMemo(() => Array.from({ length: ROWS * 2 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * 3.1, z: pillarZ(Math.floor(i / 2)), at: 4.01 + Math.floor(i / 2) * 0.04 })), []);
  useFrame(() => {
    lamps.forEach((l, i) => {
      const g = refs.current[i];
      if (g) g.visible = rail.p >= l.at;
    });
  });
  return (
    <>
      {lamps.map((l, i) => (
        <group key={i} position={[l.x, 0, l.z]}>
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.22, 0.12, 0.16, 10]} />
            <meshStandardMaterial color="#b98a2e" roughness={0.4} metalness={0.4} />
          </mesh>
          <group ref={(g) => void (refs.current[i] = g)}>
            <Flame position={[0, 0.34, 0]} size={1.1} />
          </group>
        </group>
      ))}
    </>
  );
}

/** A warm light that follows the pointer and grazes the carvings. */
function PointerLight() {
  const ref = useRef<THREE.PointLight>(null!);
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, pointer }) => {
    v.set(pointer.x, pointer.y, 0.5).unproject(camera).sub(camera.position).normalize();
    ref.current.position.copy(camera.position).addScaledVector(v, 7);
  });
  return <pointLight ref={ref} color="#ffb870" intensity={45} distance={16} decay={2} />;
}

function PalmLeaf() {
  const refs = useRef<(THREE.Group | null)[]>([]);
  useFrame(() => {
    const open = smooth(lin(rail.p, 4.42, 4.58));
    refs.current.forEach((g, i) => {
      if (g) g.rotation.y = (i - 2.5) * 0.15 * open;
    });
  });
  return (
    <group position={[0, 1.75, -59.8]} rotation-x={0.95}>
      {Array.from({ length: 6 }, (_, i) => (
        <group key={i} ref={(g) => void (refs.current[i] = g)} position={[-1.5, i * 0.04, 0]}>
          <mesh position={[1.5, 0, 0]}>
            <boxGeometry args={[3, 0.03, 0.44]} />
            <meshStandardMaterial color={i % 2 ? '#d9c48b' : '#cdb679'} roughness={0.8} emissive="#3a2a10" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function FamilyScrolls() {
  const cloth = useRef<(THREE.Group | null)[]>([]);
  const rod = useRef<(THREE.Mesh | null)[]>([]);
  const drag = useRef<number | null>(null);
  useFrame(() => {
    const base = smooth(lin(rail.p, 4.76, 4.9));
    [0, 1].forEach((i) => {
      const u = Math.max(0.02, base, Math.min(1, rail.pull[i]));
      if (cloth.current[i]) cloth.current[i]!.scale.y = u;
      if (rod.current[i]) rod.current[i]!.position.y = -4.2 * u;
    });
  });
  return (
    <>
      {[-1, 1].map((s, i) => (
        <group key={s} position={[s * 3.4, 5.7, -69.45]}>
          <mesh rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.09, 0.09, 2.5, 10]} />
            <meshStandardMaterial color="#d9a441" roughness={0.35} metalness={0.4} />
          </mesh>
          <group ref={(g) => void (cloth.current[i] = g)}>
            <mesh
              position={[0, -2.1, 0]}
              onClick={(e) => {
                if (!isUi(e) && inRange(4.6, 5)) rail.pull[i] = Math.min(1, Math.max(rail.pull[i], lin(rail.p, 4.76, 4.9)) + 0.34);
              }}
              onPointerDown={(e) => {
                if (!isUi(e)) drag.current = e.clientY;
              }}
              onPointerMove={(e) => {
                if (drag.current === null || !e.buttons || !inRange(4.6, 5)) return;
                rail.pull[i] = Math.min(1, Math.max(rail.pull[i], 0) + Math.max(0, e.clientY - drag.current) * 0.004);
                drag.current = e.clientY;
              }}
            >
              <planeGeometry args={[2.1, 4.2]} />
              <meshStandardMaterial color="#7a1f2b" roughness={0.6} side={THREE.DoubleSide} emissive="#2a0508" />
            </mesh>
            <mesh position={[0, -2.1, 0.01]}>
              <planeGeometry args={[1.8, 3.9]} />
              <meshStandardMaterial color="#8f2a36" roughness={0.6} emissive="#330a0e" />
            </mesh>
          </group>
          <mesh ref={(m) => void (rod.current[i] = m)} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.07, 0.07, 2.4, 10]} />
            <meshStandardMaterial color="#d9a441" roughness={0.35} metalness={0.4} />
          </mesh>
        </group>
      ))}
    </>
  );
}

export function Hall() {
  return (
    <Range from={3.6} to={5.06}>
      <Shell />
      <Shafts />
      <AisleLamps />
      <PointerLight />
      <PalmLeaf />
      <FamilyScrolls />
      <pointLight position={[0, 5.5, -18]} color="#ffb070" intensity={55} distance={34} decay={2} />
      <pointLight position={[0, 5.5, -42]} color="#ffb070" intensity={55} distance={34} decay={2} />
      <pointLight position={[0, 4.5, -63]} color="#ffc890" intensity={70} distance={26} decay={2} />
    </Range>
  );
}
