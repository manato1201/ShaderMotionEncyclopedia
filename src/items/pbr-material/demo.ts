import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { phase, pingpong, TAU } from "../../kit/math";
import { LOOP, createMaterial } from "./three";
import type { Demo } from "../../demos/types";
const demo: Demo = { id: "pbr-material", still: 3.0, setup(S) {
  const studio = S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 50, env: 0.55, fogNear: 10, fogFar: 24, focus: new THREE.Vector3(0,1,0) });
  // 背景の窓明かり(映り込みの形になる)
  for (const [x,y,w,h] of [[-2.6,2.2,1.1,2.4],[0.2,2.7,1.6,1.2],[2.7,2.0,0.9,2.0]] as const) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(w, h), S.mat.glow("#9db8d8", 0.55));
    win.position.set(x, y, -3.2); S.scene.add(win);
  }
  const specs = [
    { x: -1.65, rough: 0.06, metal: 1, color: new THREE.Color("#e8c88a"), label: "磨いた金" },
    { x: -0.55, rough: 0.42, metal: 1, color: new THREE.Color("#b8bcc2"), label: "粗い金属" },
    { x: 0.55, rough: 0.28, metal: 0, color: new THREE.Color("#e4dfd6"), label: "陶器" },
    { x: 1.65, rough: 0.92, metal: 0, color: new THREE.Color("#2a2d33"), label: "ゴム" },
  ];
  const mats: THREE.ShaderMaterial[] = [], balls: THREE.Mesh[] = [];
  for (const sp of specs) {
    const m = studio.bind(createMaterial());
    m.uniforms.uRoughness!.value = sp.rough; m.uniforms.uMetalness!.value = sp.metal;
    (m.uniforms.uBaseColor!.value as THREE.Color).copy(sp.color);
    mats.push(m);
    const stand = S.props.pedestal(0.34, 0.55, "amber"); stand.position.x = sp.x; S.scene.add(stand);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.42, 64, 40), m);
    ball.position.set(sp.x, 0.99, 0); ball.castShadow = true; S.scene.add(ball); balls.push(ball);
  }
  S.camera.fov = 38; S.camera.position.set(0.5, 1.9, 5.6); S.target.set(0, 1.05, 0);
  return { update(t, on) {
      const sweep = pingpong(phase(t, LOOP));
      mats.forEach((m, i) => { m.uniforms.uTime!.value = t; m.uniforms.uOn!.value = on ? 1 : 0;
        m.uniforms.uAmount!.value = sweep;
        if (i === 1) m.uniforms.uRoughness!.value = 0.08 + sweep * 0.8;
        (m.uniforms.uCamPos!.value as THREE.Vector3).copy(S.camera.position); });
      balls.forEach((b, i) => { b.rotation.y = phase(t, LOOP) * TAU * (i % 2 ? -1 : 1); });
    },
    hud(t, on) { const r = 0.08 + pingpong(phase(t, LOOP)) * 0.8;
      return { tag: on ? "PBR(粗さ・金属度)" : "拡散反射だけ", lines: [`粗い金属の粗さ ${fmt.num(on ? r : 0.95)} · 金属度 ${on ? "1.00" : "0.00"}`, "磨いた金 0.06 / 陶器 0.28 / ゴム 0.92"] }; },
    select: balls };
} };
export default demo;
