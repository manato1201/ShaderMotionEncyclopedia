import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { phase, TAU } from "../../kit/math";
import { LOOP, createMaterial } from "./three";
import type { Demo } from "../../demos/types";
const demo: Demo = { id: "watercolor-style", still: 3.0, setup(S) {
  const studio = S.studio({ floor: "plain", keyIntensity: 1.6, fogNear: 9, fogFar: 22, focus: new THREE.Vector3(0,1.3,0) });
  const mat = studio.bind(createMaterial());
  const easel = new THREE.Group();
  const wood = S.mat.matte("#7a5a3a");
  for (const s of [-1, 1]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.6, 0.07), wood);
    leg.position.set(s * 0.85, 1.3, 0); leg.rotation.z = -s * 0.10; leg.castShadow = true; easel.add(leg); }
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.4, 0.07), wood);
  back.position.set(0, 1.2, -0.55); back.rotation.x = 0.35; easel.add(back);
  const tray = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.07, 0.16), wood);
  tray.position.set(0, 0.62, 0.06); easel.add(tray);
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.65), S.mat.ceramic("#f4efe2"));
  paper.position.set(0, 1.55, 0.02); easel.add(paper);
  const painting = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.48), mat);
  painting.position.set(0, 1.55, 0.045); easel.add(painting);
  S.scene.add(easel);
  const potCols = ["#3a6ea8", "#4a8a5a", "#e8b84a", "#c85a4a"];
  potCols.forEach((c, i) => { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.16, 20), S.mat.ceramic(c));
    pot.position.set(-0.75 + i * 0.42, 0.08, 0.95); pot.castShadow = true; S.scene.add(pot); });
  const brush = new THREE.Group();
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.85, 12), wood);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.16, 14), S.mat.ceramic("#3a6ea8"));
  tip.position.y = 0.5; brush.add(handle, tip);
  brush.position.set(1.35, 0.45, 0.7); brush.rotation.z = 0.7; S.scene.add(brush);
  S.camera.fov = 38; S.camera.position.set(0.5, 1.9, 5.0); S.target.set(0, 1.35, 0);
  return { update(t, on) {
      mat.uniforms.uTime!.value = t; mat.uniforms.uOn!.value = on ? 1 : 0; mat.uniforms.uAmount!.value = on ? 1 : 0;
      (mat.uniforms.uCamPos!.value as THREE.Vector3).copy(S.camera.position);
      brush.rotation.z = 0.7 + Math.sin(phase(t, LOOP) * TAU * 2) * 0.08;
      brush.position.y = 0.45 + Math.sin(phase(t, LOOP) * TAU * 2 + 1.0) * 0.05;
    },
    hud(t, on) { return { tag: on ? "水彩画風(にじみ・顔料・紙の粒)" : "平坦な色面", lines: [`にじみ幅 ${on ? "±0.035" : "0.000"} · 顔料の溜まり ${on ? "縁 ×0.72" : "なし"}`, `雲の揺れ ${fmt.num(Math.sin(phase(t, LOOP) * TAU) * 0.004, 3)}`] }; },
    select: [easel] };
} };
export default demo;
