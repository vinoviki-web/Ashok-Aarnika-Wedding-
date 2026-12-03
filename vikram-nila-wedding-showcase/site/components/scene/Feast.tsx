'use client';

import { useFrame } from '@react-three/fiber';
import { useMemo, useRef, type ReactNode } from 'react';
import * as THREE from 'three';
import { wedding } from '@/data/wedding';
import { rail } from '@/lib/rail';
import { useStore } from '@/lib/store';

const LEAF_W = 5.8;
const LEAF_Y = 1.115;
const smooth = (v: number) => v * v * (3 - 2 * v);
/** Half-height of the leaf at a point along its length: narrow at the left tip, broad at the cut end. */
const leafHalf = (t: number) => 1.22 + 0.5 * Math.pow(smooth(t), 0.7);

function leafTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const g = c.getContext('2d')!;
  const base = g.createLinearGradient(0, 0, 0, 512);
  base.addColorStop(0, '#2c7426');
  base.addColorStop(0.42, '#49a03a');
  base.addColorStop(0.5, '#5fb04a');
  base.addColorStop(0.58, '#49a03a');
  base.addColorStop(1, '#2a6e25');
  g.fillStyle = base;
  g.fillRect(0, 0, 1024, 512);
  // side veins sweep away from the centre rib, as on a real banana leaf
  for (let x = -40; x < 1064; x += 5) {
    const a = 0.05 + Math.random() * 0.13;
    g.strokeStyle = Math.random() > 0.5 ? `rgba(20,70,18,${a})` : `rgba(190,235,150,${a})`;
    g.lineWidth = 1 + Math.random();
    g.beginPath();
    g.moveTo(x, 256);
    g.quadraticCurveTo(x + 10, 150, x + 34, 0);
    g.moveTo(x, 256);
    g.quadraticCurveTo(x + 10, 362, x + 34, 512);
    g.stroke();
  }
  for (let i = 0; i < 26; i++) {
    g.fillStyle = `rgba(15,60,15,${Math.random() * 0.1})`;
    g.beginPath();
    g.ellipse(Math.random() * 1024, Math.random() * 512, 30 + Math.random() * 80, 10 + Math.random() * 24, 0, 0, 7);
    g.fill();
  }
  const rib = g.createLinearGradient(0, 246, 0, 266);
  rib.addColorStop(0, 'rgba(120,180,80,0)');
  rib.addColorStop(0.5, '#a9cf7c');
  rib.addColorStop(1, 'rgba(120,180,80,0)');
  g.fillStyle = rib;
  g.fillRect(0, 246, 1024, 20);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  // ShapeGeometry uses raw x/y as UVs, so map the leaf's extent onto the picture.
  t.repeat.set(1 / LEAF_W, 1 / 3.4);
  t.offset.set(0.5, 0.5);
  return t;
}

/** A speckled greyscale picture, tinted per dish, so food looks grainy rather than like plastic. */
function grainTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  g.fillStyle = '#e9e9e9';
  g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 1400; i++) {
    const v = Math.random();
    g.fillStyle = v > 0.5 ? `rgba(255,255,255,${0.3 + Math.random() * 0.6})` : `rgba(0,0,0,${0.04 + Math.random() * 0.16})`;
    const s = 1 + Math.random() * 4;
    g.fillRect(Math.random() * 128, Math.random() * 128, s, s * (0.5 + Math.random()));
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 2);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function lumpyGeometry() {
  const geo = new THREE.IcosahedronGeometry(1, 4);
  const p = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = Math.sin(v.x * 7.3 + v.y * 3.1) * 0.5 + Math.sin(v.z * 9.1 + v.x * 4.7) * 0.5 + Math.sin(v.y * 11.3 + v.z * 5.9) * 0.4;
    v.multiplyScalar(1 + n * 0.09);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

function Pop({ x, z, children }: { x: number; z: number; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null!);
  const s = useRef(0);
  useFrame((_, dt) => {
    s.current += (1 - s.current) * Math.min(1, dt * (rail.reduced ? 60 : 7));
    ref.current.scale.setScalar(Math.max(0.001, s.current));
  });
  return (
    <group ref={ref} position={[x, LEAF_Y + 0.005, z]} scale={0.001}>
      {children}
    </group>
  );
}

export function Feast() {
  const served = useStore((s) => s.served);
  const { leafGeo, leafMap, grain, lump } = useMemo(() => {
    const shape = new THREE.Shape();
    const N = 48;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const y = leafHalf(t) + Math.sin(i * 1.7) * 0.03;
      if (i === 0) shape.moveTo(-LEAF_W / 2, y * 0.35);
      shape.lineTo(-LEAF_W / 2 + t * LEAF_W, y);
    }
    for (let i = N; i >= 0; i--) {
      const t = i / N;
      shape.lineTo(-LEAF_W / 2 + t * LEAF_W + (i === N ? 0.05 : 0), -(leafHalf(t) + Math.sin(i * 2.3 + 1) * 0.03));
    }
    shape.lineTo(-LEAF_W / 2, -leafHalf(0) * 0.35);
    shape.closePath();
    return { leafGeo: new THREE.ShapeGeometry(shape), leafMap: leafTexture(), grain: grainTexture(), lump: lumpyGeometry() };
  }, []);

  const food = (color: string, rough = 0.8) => <meshStandardMaterial color={color} map={grain} bumpMap={grain} bumpScale={0.9} roughness={rough} />;
  const mound = (r: number, color: string, h = 0.5, at: [number, number, number] = [0, 0, 0]) => (
    <mesh geometry={lump} position={at} scale={[r, r * h, r]}>
      {food(color)}
    </mesh>
  );

  return (
    <group position={[0, 0, -215]}>
      <mesh position={[0, 0.95, 0]}>
        <boxGeometry args={[8.4, 0.3, 5.4]} />
        <meshStandardMaterial color="#4a2f1c" roughness={0.55} />
      </mesh>
      <mesh geometry={leafGeo} position={[0, LEAF_Y, 0]} rotation-x={-Math.PI / 2}>
        <meshStandardMaterial map={leafMap} roughness={0.42} />
      </mesh>

      {wedding.feast.slice(0, served).map((d) => {
        const x = d.x * 2.45;
        const z = d.z * 1.3;
        const s = d.size;
        return (
          <Pop key={d.name} x={x} z={z}>
            {d.kind === 'mound' && mound(0.3 * s, d.color)}
            {d.kind === 'pickle' && (
              <>
                {mound(0.13, '#f4f4f0', 0.5, [-0.2, 0, 0.12])}
                {mound(0.17, d.color, 0.55, [0.08, 0, -0.04])}
              </>
            )}
            {d.kind === 'chips' &&
              [0, 1, 2, 3, 4, 5, 6].map((i) => (
                <mesh key={i} position={[Math.cos(i * 2.4) * 0.2 * (i ? 1 : 0), 0.015 + i * 0.012, Math.sin(i * 2.4) * 0.2 * (i ? 1 : 0)]} rotation={[0.12 * Math.sin(i * 3), i, 0.12 * Math.cos(i * 5)]}>
                  <cylinderGeometry args={[0.13, 0.13, 0.014, 16]} />
                  {food(d.color, 0.6)}
                </mesh>
              ))}
            {d.kind === 'vadai' && (
              <mesh position={[0, 0.07, 0]} rotation-x={Math.PI / 2} scale={[1, 1, 0.75]}>
                <torusGeometry args={[0.15, 0.085, 10, 24]} />
                {food(d.color, 0.7)}
              </mesh>
            )}
            {d.kind === 'appalam' && (
              <>
                <mesh position={[0, 0.03, 0]} rotation-z={0.03}>
                  <cylinderGeometry args={[0.62, 0.62, 0.018, 44]} />
                  {food(d.color, 0.65)}
                </mesh>
                {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                  <mesh key={i} position={[Math.cos(i * 2.1) * (0.12 + (i % 4) * 0.11), 0.04, Math.sin(i * 2.1) * (0.12 + (i % 4) * 0.11)]} scale={[1, 0.35, 1]}>
                    <sphereGeometry args={[0.06 + (i % 3) * 0.02, 10, 8]} />
                    {food('#f3dca4', 0.6)}
                  </mesh>
                ))}
              </>
            )}
            {d.kind === 'rice' && (
              <>
                {mound(0.72, d.color, 0.42)}
                {mound(0.3, '#b5651d', 0.3, [0.12, 0.22, -0.05])}
              </>
            )}
            {d.kind === 'bowl' && (
              <>
                <mesh position={[0, 0.11, 0]}>
                  <cylinderGeometry args={[0.31, 0.24, 0.22, 28, 1, true]} />
                  <meshStandardMaterial color="#e3e3e3" roughness={0.25} metalness={0.55} side={THREE.DoubleSide} />
                </mesh>
                <mesh position={[0, 0.17, 0]}>
                  <cylinderGeometry args={[0.29, 0.29, 0.02, 28]} />
                  {food(d.color, 0.35)}
                </mesh>
              </>
            )}
          </Pop>
        );
      })}

      <mesh position={[3.55, 1.45, -1.75]}>
        <cylinderGeometry args={[0.3, 0.24, 0.7, 20]} />
        <meshStandardMaterial color="#c9962a" roughness={0.35} metalness={0.45} emissive="#3a2600" />
      </mesh>
      <pointLight position={[1.5, 5.5, 2.5]} color="#ffe2b8" intensity={150} distance={22} decay={2} />
      <pointLight position={[-3, 4, -2]} color="#fff1dc" intensity={50} distance={16} decay={2} />
    </group>
  );
}
