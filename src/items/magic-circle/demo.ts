import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { phase, rng, TAU } from "../../kit/math";
import { LOOP, createMaterial } from "./three";
import type { Demo } from "../../demos/types";
const demo: Demo = { id: "magic-circle", still: 3.0, setup(S) {
  const studio = S.studio({ floor: "plain", keyIntensity: 1.1, rim: 0.7, fogNear: 9, fogFar: 24, focus: new THREE.Vector3(0,0.6,0) });
  const mat = studio.bind(createMaterial());
  const disc = new THREE.Mesh(new THREE.CircleGeometry(2.1, 96), mat);
  disc.rotation.x = -Math.PI / 2; disc.position.y = 0.02; disc.receiveShadow = true; S.scene.add(disc);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.07, 12, 96), S.mat.matte("graphite"));
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.05; S.scene.add(rim);
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU;
    const pillar = S.props.block(0.28, 1.5 + (k % 2) * 0.5, 0.28, S.mat.matte("stone"));
    pillar.position.set(Math.cos(a) * 3.1, 0, Math.sin(a) * 3.1); pillar.rotation.y = -a; S.scene.add(pillar);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 14), S.mat.glow("teal", 2.4));
    orb.position.set(Math.cos(a) * 3.1, 1.65 + (k % 2) * 0.5, Math.sin(a) * 3.1); S.scene.add(orb);
  }
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), S.mat.glow("#3fd8c7", 1.8));
  crystal.scale.y = 1.7; crystal.castShadow = true; S.scene.add(crystal);
  const N = 240, pos = new Float32Array(N * 3), seed = rng(11), base: number[][] = [];
  for (let i = 0; i < N; i++) { const a = seed() * TAU, r = 0.3 + seed() * 1.7; base.push([Math.cos(a)*r, seed(), Math.sin(a)*r, 0.5 + seed()]); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const sparks = new THREE.Points(geo, new THREE.PointsMaterial({ color: "#7dfce8", size: 0.05, transparent: true, opacity: 0.95 }));
  S.scene.add(sparks);
  S.camera.fov = 40; S.camera.position.set(0.6, 3.4, 6.2); S.target.set(0, 0.55, 0);
  return { update(t, on) {
      mat.uniforms.uTime!.value = t; mat.uniforms.uOn!.value = on ? 1 : 0; mat.uniforms.uAmount!.value = on ? 1 : 0;
      (mat.uniforms.uCamPos!.value as THREE.Vector3).copy(S.camera.position);
      const u = phase(t, LOOP);
      crystal.position.y = on ? 1.15 + Math.sin(u * TAU * 2) * 0.16 : 0.62;
      crystal.rotation.y = u * TAU * 2;
      sparks.visible = on;
      for (let i = 0; i < N; i++) { const b = base[i]!;
        const h = (b[1]! + t * 0.22 * b[3]!) % 1;
        pos[i*3] = b[0]! * (1 - h * 0.35); pos[i*3+1] = 0.1 + h * 2.4; pos[i*3+2] = b[2]! * (1 - h * 0.35); }
      geo.attributes.position!.needsUpdate = true;
    },
    hud(t, on) { const deg = phase(t, LOOP) * 360; return { tag: on ? "魔法陣(発動中)" : "石の円盤", lines: [`外周 ${fmt.deg(deg)} · 内周 ${fmt.deg(-deg * 2)}`, `結晶の高さ ${fmt.num(on ? 1.15 + Math.sin(phase(t, LOOP) * TAU * 2) * 0.16 : 0.62)}`] }; },
    select: [crystal] };
} };
export default demo;
