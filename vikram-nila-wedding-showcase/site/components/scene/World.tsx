'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import * as THREE from 'three';
import { lights, samplePose } from '@/lib/path';
import { lin, rail } from '@/lib/rail';
import { useStore } from '@/lib/store';
import { Arrival } from './Arrival';
import { Hall } from './Hall';
import { Courtyard } from './Courtyard';
import { Night } from './Night';
import { pavingTexture, stripeTexture } from './util';

const lightKeys = lights.map((k) => ({ ...k, skyC: new THREE.Color(k.sky), sunC: new THREE.Color(k.sunColor) }));

/** Moves the camera along the path and blends the time of day, both from the scroll position. */
function Rig() {
  const { camera, scene, size } = useThree();
  const hemi = useRef<THREE.HemisphereLight>(null!);
  const sun = useRef<THREE.DirectionalLight>(null!);
  const v = useMemo(() => ({ look: new THREE.Vector3(0, 99, 20), tp: new THREE.Vector3(), tl: new THREE.Vector3(), sky: new THREE.Color('#f1c6a3') }), []);

  useEffect(() => {
    scene.fog = new THREE.FogExp2('#f1c6a3', 0.012);
    scene.background = v.sky;
  }, [scene, v]);

  useFrame((_, dt) => {
    const cam = camera as THREE.PerspectiveCamera;
    const aspect = size.width / size.height;
    const pose = samplePose(rail.p, aspect);
    const k = rail.reduced ? 1 : 1 - Math.exp(-Math.min(dt, 0.1) * 4.5);
    cam.position.lerp(v.tp.set(...pose.pos), k);
    v.look.lerp(v.tl.set(...pose.look), k);
    cam.lookAt(v.look);
    const fov = aspect < 0.85 ? 72 : aspect < 1.3 ? 60 : 50;
    if (cam.fov !== fov) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }

    let i = 0;
    while (i < lightKeys.length - 2 && lightKeys[i + 1].t <= rail.p) i++;
    const a = lightKeys[i];
    const b = lightKeys[i + 1];
    const f = lin(rail.p, a.t, b.t);
    v.sky.copy(a.skyC).lerp(b.skyC, f);
    const fog = scene.fog as THREE.FogExp2;
    fog.color.copy(v.sky);
    fog.density = a.fog + (b.fog - a.fog) * f;
    hemi.current.intensity = a.hemi + (b.hemi - a.hemi) * f;
    hemi.current.color.copy(v.sky).lerp(new THREE.Color('#ffffff'), 0.5);
    sun.current.intensity = a.sun + (b.sun - a.sun) * f;
    sun.current.color.copy(a.sunC).lerp(b.sunC, f);
  });

  return (
    <>
      <hemisphereLight ref={hemi} args={['#ffffff', '#6b5a48', 1]} />
      <directionalLight ref={sun} position={[40, 70, 50]} />
    </>
  );
}

/** Lowers the render resolution only after sustained slow frames, and raises it again when things recover. */
function AdaptiveDpr() {
  const setDpr = useThree((s) => s.setDpr);
  const acc = useRef({ t: 0, n: 0, dpr: 0 });
  useFrame((_, dt) => {
    const a = acc.current;
    if (!a.dpr) a.dpr = Math.min(window.devicePixelRatio, 1.75);
    a.t += dt;
    a.n++;
    if (a.n < 90) return;
    const avg = a.t / a.n;
    a.t = 0;
    a.n = 0;
    const ceil = Math.min(window.devicePixelRatio, 1.75);
    const next = avg > 1 / 38 ? Math.max(0.75, a.dpr - 0.25) : avg < 1 / 55 ? Math.min(ceil, a.dpr + 0.25) : a.dpr;
    if (next !== a.dpr) {
      a.dpr = next;
      setDpr(next);
    }
  });
  return null;
}

function Stars() {
  const ref = useRef<THREE.Points>(null!);
  const geo = useMemo(() => {
    const pos = new Float32Array(600 * 3);
    for (let i = 0; i < 600; i++) {
      const a = Math.random() * Math.PI * 2;
      const e = Math.random() * 1.3 + 0.08;
      pos.set([Math.cos(a) * Math.cos(e) * 400, Math.sin(e) * 400, Math.sin(a) * Math.cos(e) * 400], i * 3);
    }
    return new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3));
  }, []);
  useFrame(({ camera }) => {
    const o = lin(rail.p, 6.6, 7.4);
    ref.current.visible = o > 0;
    ref.current.position.copy(camera.position);
    (ref.current.material as THREE.PointsMaterial).opacity = o;
  });
  return (
    <points ref={ref} geometry={geo} frustumCulled={false}>
      <pointsMaterial color="#fff3d6" size={1.8} sizeAttenuation={false} transparent fog={false} depthWrite={false} />
    </points>
  );
}

function Grounds() {
  const tex = useMemo(
    () => ({
      earth: pavingTexture(60, 30, '#a67e5f', 'rgba(0,0,0,0.04)'),
      path: pavingTexture(4, 28, '#b7a48f', 'rgba(60,40,20,0.35)'),
      court: pavingTexture(36, 170, '#a3927f', 'rgba(50,35,20,0.3)'),
      wallFront: stripeTexture(30),
      wallSide: stripeTexture(200),
    }),
    [],
  );
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 40]}>
        <planeGeometry args={[240, 120]} />
        <meshStandardMaterial map={tex.earth} roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 34]}>
        <planeGeometry args={[8, 56]} />
        <meshStandardMaterial map={tex.path} roughness={0.9} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -205]}>
        <planeGeometry args={[72, 410]} />
        <meshStandardMaterial map={tex.court} roughness={0.9} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 40.5, 3, 0]}>
            <boxGeometry args={[59, 6, 1]} />
            <meshStandardMaterial map={tex.wallFront} roughness={0.9} />
          </mesh>
          <mesh position={[s * 36, 3, -205]}>
            <boxGeometry args={[1, 6, 410]} />
            <meshStandardMaterial map={tex.wallSide} roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function World({ eventSource }: { eventSource: RefObject<HTMLDivElement | null> }) {
  return (
    <Canvas
      eventSource={eventSource as RefObject<HTMLElement>}
      eventPrefix="client"
      dpr={[1, 1.75]}
      camera={{ fov: 50, near: 0.1, far: 900, position: [0, 96, 70] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onCreated={() => setTimeout(() => useStore.getState().setReady(), 500)}
    >
      <Rig />
      <AdaptiveDpr />
      <Stars />
      <Grounds />
      <Arrival />
      <Hall />
      <Courtyard />
      <Night />
    </Canvas>
  );
}
