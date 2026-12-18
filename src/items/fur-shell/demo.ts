import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { phase, TAU } from "../../kit/math";
import { LOOP, createMaterial } from "./three";
import type { Demo } from "../../demos/types";
const demo: Demo = { id: "fur-shell", still: 2.0, setup(S) {
  const studio = S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 45, fogNear: 9, fogFar: 22, focus: new THREE.Vector3(0,0.7,0) });
  const LAYERS = 18;
  const mats: THREE.ShaderMaterial[] = [];
  const fox = new THREE.Group();
  const addFur = (geo: THREE.BufferGeometry, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1, rz = 0) => {
    for (let k = 0; k < LAYERS; k++) {
      const m = studio.bind(createMaterial()); m.uniforms.uShell!.value = k / (LAYERS - 1); mats.push(m);
      const mesh = new THREE.Mesh(geo, m);
      mesh.position.set(x, y, z); mesh.scale.set(sx, sy, sz); mesh.rotation.z = rz;
      mesh.castShadow = k === 0; fox.add(mesh);
    }
  };
  addFur(new THREE.SphereGeometry(0.62, 48, 32), 0, 0.78, 0, 1.45, 0.92, 0.95);       // 胴
  addFur(new THREE.SphereGeometry(0.34, 40, 28), 1.02, 1.12, 0, 1, 0.95, 0.9);          // 頭
  addFur(new THREE.ConeGeometry(0.20, 0.55, 24), 1.38, 1.02, 0, 1, 1, 1, -Math.PI / 2.3); // 鼻先
  for (const s of [-1, 1]) addFur(new THREE.ConeGeometry(0.13, 0.34, 18), 0.92, 1.52, s * 0.18, 1, 1, 1, -0.15);
  addFur(new THREE.CapsuleGeometry(0.20, 0.75, 10, 24), -1.15, 0.95, 0, 1, 1, 1, 0.9);    // 尾
  const legMat = S.mat.matte("#4a2c16");
  for (const [x,z] of [[0.55,0.32],[0.55,-0.32],[-0.55,0.32],[-0.55,-0.32]] as const) {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.5, 8, 18), legMat);
    leg.position.set(x, 0.34, z); leg.castShadow = true; fox.add(leg);
  }
  const eyeMat = S.mat.matte("ink");
  for (const s of [-1, 1]) { const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 14, 10), eyeMat);
    eye.position.set(1.30, 1.20, s * 0.16); fox.add(eye); }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), eyeMat);
  nose.position.set(1.62, 0.98, 0); fox.add(nose);
  fox.rotation.y = -0.35; S.scene.add(fox);
  for (const [x,z,s] of [[-2.6,-1.6,1.2],[2.8,-1.9,1.5],[0.4,-2.6,1.0]] as const) {
    const pine = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.9, 16), S.mat.matte("#24402e"));
    pine.position.set(x, 0.95 * s, z); pine.scale.setScalar(s); S.scene.add(pine);
  }
  S.camera.fov = 38; S.camera.position.set(1.6, 1.7, 5.2); S.target.set(0.1, 0.85, 0);
  return { update(t, on) {
      for (const m of mats) { m.uniforms.uTime!.value = t; m.uniforms.uOn!.value = on ? 1 : 0; m.uniforms.uAmount!.value = on ? 1 : 0;
        (m.uniforms.uCamPos!.value as THREE.Vector3).copy(S.camera.position); }
      fox.position.y = Math.sin(phase(t, LOOP) * TAU * 2) * 0.02;
      fox.rotation.y = -0.35 + Math.sin(phase(t, LOOP) * TAU) * 0.06;
    },
    hud(t, on) { return { tag: on ? "毛皮(シェル18層)" : "つるつるの体", lines: [`殻 ${on ? LAYERS : 1} 層 · 毛の長さ ${on ? "0.09" : "0.00"}`, `風の揺れ ${fmt.num(Math.sin(phase(t, LOOP) * TAU * 2) * 0.012, 3)}`] }; },
    select: [fox] };
} };
export default demo;
