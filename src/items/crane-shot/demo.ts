import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { rng } from "../../kit/math";
import { LOOP, cranePose } from "./three";
import type { Demo } from "../../demos/types";
const demo: Demo = { id: "crane-shot", still: 4.5, setup(S) {
  S.studio({ floor: "plain", keyAzimuth: -50, keyElevation: 38, fogNear: 14, fogFar: 42, focus: new THREE.Vector3(0,1,0) });
  const roof = S.props.block(9, 0.25, 7, S.mat.matte("#4a4440")); roof.position.set(0, -0.25, 0.5); S.scene.add(roof);
  for (let k = 0; k < 9; k++) { const post = S.props.block(0.07, 0.85, 0.07, S.mat.metal("graphite"));
    post.position.set(-3.6 + k * 0.9, 0, 3.4); S.scene.add(post); }
  const rail = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.06, 0.06), S.mat.metal("stone"));
  rail.position.set(0, 0.88, 3.4); S.scene.add(rail);
  const ped = S.props.pedestal(0.75, 0.8, "amber"); S.scene.add(ped);
  const statue = new THREE.Group();
  const figure = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.75, 12, 28), S.mat.metal("#c8a86a"));
  figure.position.y = 0.75; statue.add(figure);
  const headS = new THREE.Mesh(new THREE.SphereGeometry(0.19, 28, 20), S.mat.metal("#c8a86a"));
  headS.position.y = 1.52; statue.add(headS);
  const wing = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.5, 20), S.mat.metal("#b8985a"));
  wing.position.set(-0.45, 1.05, -0.15); wing.rotation.z = 0.7; wing.scale.z = 0.35; statue.add(wing);
  const wing2 = wing.clone(); wing2.position.x = 0.45; wing2.rotation.z = -0.7; statue.add(wing2);
  statue.position.y = 0.68; statue.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
  S.scene.add(statue);
  const seed = rng(31);
  for (let i = 0; i < 42; i++) {
    const h = 1.5 + seed() * 4.5;
    const b = S.props.block(1 + seed() * 1.4, h, 1 + seed(), S.mat.matte(i % 3 ? "#3d434c" : "#4c443c"));
    const a = (seed() - 0.5) * 2.4, r = 11 + seed() * 10;
    b.position.set(Math.sin(a) * r, -1.5, -Math.cos(a) * r); S.scene.add(b);
    if (i % 3 === 0) { const win = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.7), S.mat.glow("#ffb056", 1.3));
      win.position.set(b.position.x, h * 0.55, b.position.z + 0.75); S.scene.add(win); }
  }
  S.camera.fov = 42; S.target.set(0, 1.35, 0);
  return { update(t, on) {
      const p = cranePose(t, on);
      S.camera.position.set(p.pos[0], p.pos[1], p.pos[2]);
      S.target.set(0, 1.35, 0);
      statue.rotation.y = Math.sin(t / LOOP * Math.PI * 2) * 0.08;
    },
    hud(t, on) { const p = cranePose(t, on);
      const dep = Math.atan2(p.height - 1.35, Math.hypot(p.pos[0], p.pos[2])) * 180 / Math.PI;
      return { tag: on ? "クレーンショット(上がって回り込む)" : "低い位置で固定", lines: [`カメラ高さ ${fmt.num(p.height)}m · 方位 ${fmt.deg(p.azimuthDeg)}`, `俯角 ${fmt.deg(dep, 1)}`] }; },
    select: [statue],
    backstage: { position: new THREE.Vector3(-13, 7, 9), target: new THREE.Vector3(0, 1.5, 0) } };
} };
export default demo;
