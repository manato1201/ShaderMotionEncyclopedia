import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { phase, pingpong, smoothstep, TAU } from "../../kit/math";
import { LOOP, createMaterial } from "./three";
import { flameGeometry } from "../../kit/dressing";
import type { Demo } from "../../demos/types";
const demo: Demo = { id: "melting-wax", still: 4.2, setup(S) {
  const studio = S.studio({ floor: "plain", keyIntensity: 1.2, rim: 0.5, fogNear: 8, fogFar: 20, focus: new THREE.Vector3(0,0.8,0) });
  const waxMat = studio.bind(createMaterial());
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 0.09, 48), S.mat.metal("graphite"));
  plate.position.y = 0.045; plate.receiveShadow = true; S.scene.add(plate);
  const pool = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.035, 48), S.mat.ceramic("#f2ddae"));
  pool.position.y = 0.105; S.scene.add(pool);
  const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.37, 1.35, 64, 24, true), waxMat);
  candle.position.y = 0.09 + 0.675; candle.castShadow = candle.receiveShadow = true; S.scene.add(candle);
  const topDisc = new THREE.Mesh(new THREE.CircleGeometry(0.35, 48), S.mat.ceramic("#f6e3b8"));
  topDisc.rotation.x = -Math.PI / 2; S.scene.add(topDisc);
  const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 8), S.mat.rubber());
  wick.position.y = 1.48; S.scene.add(wick);
  const flame = new THREE.Mesh(flameGeometry(0.075, 0.34).translate(0, -0.15, 0), S.mat.glow("#ffb056", 1.8));
  S.scene.add(flame);
  const core = new THREE.Mesh(flameGeometry(0.036, 0.16).translate(0, -0.08, 0), S.mat.glow("#fff3c8", 2.2));
  S.scene.add(core);
  const light = new THREE.PointLight("#ffb056", 6, 6, 1.8); S.scene.add(light);
  for (const [x,z,s] of [[-1.5,-0.9,0.7],[1.6,-1.1,0.9]] as const) {
    const other = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.9 * s, 32), S.mat.ceramic("#e8dcc4"));
    other.position.set(x, 0.45 * s, z); other.castShadow = true; S.scene.add(other);
    const small = new THREE.Mesh(flameGeometry(0.05, 0.2), S.mat.glow("#ffb056", 1.6));
    small.position.set(x, 0.9 * s + 0.04, z); S.scene.add(small);
  }
  S.camera.fov = 38; S.camera.position.set(0.7, 1.7, 4.4); S.target.set(0, 0.85, 0);
  const amountAt = (t: number) => smoothstep(0.08, 0.52, pingpong(phase(t, LOOP)));
  return { update(t, on) {
      const a = on ? amountAt(t) : 0, u = phase(t, LOOP);
      waxMat.uniforms.uTime!.value = t; waxMat.uniforms.uOn!.value = on ? 1 : 0; waxMat.uniforms.uAmount!.value = a;
      (waxMat.uniforms.uCamPos!.value as THREE.Vector3).copy(S.camera.position);
      const flick = Math.sin(u * TAU * 3) * 0.5 + Math.sin(u * TAU * 7 + 1.3) * 0.5;
      const topY = 1.44 - a * 0.06;
      topDisc.position.y = topY + 0.005; topDisc.scale.setScalar(1 + a * 0.06);
      flame.position.set(flick * 0.02, topY + 0.22, 0); flame.scale.y = 1 + flick * 0.1; flame.rotation.z = flick * 0.10;
      core.position.set(flick * 0.014, topY + 0.16, 0);
      wick.position.y = topY + 0.04;
      light.position.set(flick * 0.05, topY + 0.35, 0.25); light.intensity = 5.2 + flick * 1.1;
      const r = 0.30 + a * 0.34; pool.scale.set(r, 1, r);
    },
    hud(t, on) { const a = on ? amountAt(t) : 0; return { tag: on ? "溶ける蝋" : "固いままの蝋", lines: [`溶解 ${fmt.pct(a)} · 池の半径 ${fmt.num(0.30 + a * 0.34)}`, `蝋の高さ ${fmt.num(1.35 - a * 0.06)}`] }; },
    select: [candle] };
} };
export default demo;
