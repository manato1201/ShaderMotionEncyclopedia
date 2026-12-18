import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { phase, TAU } from "../../kit/math";
import { LOOP, createMaterial } from "./three";
import type { Demo } from "../../demos/types";
import { armGeometry, legGeometry, torsoGeometry } from "../../kit/body";
const demo: Demo = { id: "xray-vision", still: 2.4, setup(S) {
  const studio = S.studio({ floor: "plain", keyIntensity: 1.4, rim: 1.0, fogNear: 9, fogFar: 22, focus: new THREE.Vector3(0,1,0) });
  const skinMat = studio.bind(createMaterial());
  const boneMat = S.mat.glow("#eaf6ff", 1.1);
  const body = new THREE.Group();
  const torso = new THREE.Mesh(torsoGeometry(0.30, 0.62), skinMat);
  torso.position.y = 1.12; torso.scale.set(1.15, 1, 0.78); body.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 32, 24), skinMat);
  head.position.y = 1.78; head.scale.y = 1.15; body.add(head);
  for (const s of [-1, 1]) {
    const arm = new THREE.Mesh(armGeometry(0.09, 0.55), skinMat);
    arm.position.set(s * 0.44, 1.12, 0); arm.rotation.z = s * 0.16; body.add(arm);
    const leg = new THREE.Mesh(legGeometry(0.11, 0.62, null), skinMat);
    leg.position.set(s * 0.16, 0.42, 0); body.add(leg);
  }
  // 骨格: 頭蓋・背骨・肋骨・骨盤・四肢の骨
  const bones = new THREE.Group();
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.155, 24, 18), boneMat);
  skull.position.y = 1.80; skull.scale.y = 1.12; bones.add(skull);
  for (const s of [-1, 1]) { const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), S.mat.matte("ink"));
    eye.position.set(s * 0.06, 1.82, 0.135); bones.add(eye); }
  for (let k = 0; k < 9; k++) { const v = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 12), boneMat);
    v.position.y = 1.52 - k * 0.085; bones.add(v); }
  for (let k = 0; k < 6; k++) { const rib = new THREE.Mesh(new THREE.TorusGeometry(0.27 - Math.abs(k - 2.5) * 0.022, 0.016, 8, 40), boneMat);
    rib.position.y = 1.44 - k * 0.095; rib.rotation.x = Math.PI / 2 - 0.28; rib.scale.set(1.12, 0.8, 1); bones.add(rib); }
  const pelvis = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.035, 10, 32), boneMat);
  pelvis.position.y = 0.82; pelvis.rotation.x = Math.PI / 2; pelvis.scale.set(1.15, 0.8, 1); bones.add(pelvis);
  for (const s of [-1, 1]) {
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.5, 6, 12), boneMat);
    upper.position.set(s * 0.44, 1.14, 0); upper.rotation.z = s * 0.16; bones.add(upper);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.58, 6, 12), boneMat);
    thigh.position.set(s * 0.16, 0.44, 0); bones.add(thigh);
  }
  bones.traverse((o) => { o.renderOrder = 1; });
  body.traverse((o) => { o.renderOrder = 2; o.castShadow = true; });
  S.scene.add(bones, body);
  const ring = S.props.mark(0.75, "teal"); S.scene.add(ring);
  for (const s of [-1, 1]) { const post = S.props.block(0.08, 2.2, 0.08, S.mat.metal("graphite"));
    post.position.set(s * 0.95, 0, -0.25); S.scene.add(post); }
  const bar = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.05, 0.05), S.mat.glow("teal", 2.0));
  S.scene.add(bar);
  S.camera.fov = 38; S.camera.position.set(0.5, 1.55, 4.6); S.target.set(0, 1.05, 0);
  const scanAt = (t: number) => 0.95 + Math.sin(phase(t, LOOP) * TAU * 2) * 0.72;
  return { update(t, on) {
      const scan = scanAt(t);
      skinMat.uniforms.uTime!.value = t; skinMat.uniforms.uOn!.value = on ? 1 : 0;
      skinMat.uniforms.uAmount!.value = on ? 1 : 0; skinMat.uniforms.uScanY!.value = scan;
      (skinMat.uniforms.uCamPos!.value as THREE.Vector3).copy(S.camera.position);
      bar.visible = on; bar.position.set(0, scan, -0.25);
      boneMat.emissiveIntensity = on ? 1.5 : 0.25;
    },
    hud(t, on) { return { tag: on ? "X線透視(走査中)" : "不透明な体", lines: [`走査帯の高さ ${fmt.num(scanAt(t))}m`, `皮膚の不透明度 ${on ? "0.16〜0.81" : "1.00"}`] }; },
    select: [body] };
} };
export default demo;
