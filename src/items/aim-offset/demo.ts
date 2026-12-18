import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { phase, TAU } from "../../kit/math";
import { LOOP, aimPose } from "./three";
import type { Demo } from "../../demos/types";
import { armGeometry, legGeometry, torsoGeometry } from "../../kit/body";

function makeFigure(S: Parameters<Demo["setup"]>[0], suit: string, skin = "#e4dfd6") {
  const g = new THREE.Group();
  const suitM = S.mat.ceramic(suit), skinM = S.mat.ceramic(skin), dark = S.mat.matte("graphite");
  const torso = new THREE.Mesh(torsoGeometry(0.21, 0.42), suitM);
  torso.position.y = 1.08; torso.scale.set(1.15, 1, 0.8); g.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 28, 20), skinM);
  head.position.y = 1.58; head.scale.y = 1.12; g.add(head);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.165, 28, 12, 0, Math.PI * 2, 0, Math.PI * 0.45), dark);
  cap.position.y = 1.62; g.add(cap);
  const limb = (x: number, y: number, r: number, len: number, m: THREE.Material) => {
    const pivot = new THREE.Group(); pivot.position.set(x, y, 0);
    const mesh = new THREE.Mesh(r > 0.07 ? legGeometry(r, len, "z") : armGeometry(r, len), m);
    mesh.position.y = -len / 2 - r * 0.4; pivot.add(mesh); g.add(pivot); return pivot;
  };
  const armL = limb(-0.30, 1.32, 0.065, 0.46, suitM), armR = limb(0.30, 1.32, 0.065, 0.46, suitM);
  const legL = limb(-0.13, 0.82, 0.085, 0.55, dark), legR = limb(0.13, 0.82, 0.085, 0.55, dark);
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
  return { g, torso, head, armL, armR, legL, legR };
}

const demo: Demo = { id: "aim-offset", still: 2.0, setup(S) {
  S.studio({ floor: "grid", keyAzimuth: -35, keyElevation: 48, fogNear: 11, fogFar: 26, focus: new THREE.Vector3(0,1.2,-1) });
  const fig = makeFigure(S, "#4a5a4a");
  fig.legL.rotation.z = 0.22; fig.legR.rotation.z = -0.22;
  fig.legL.rotation.x = -0.18; fig.legR.rotation.x = 0.22;
  // 上半身グループへ胴・頭・腕を移す
  const upper = new THREE.Group(); upper.position.y = 0.88; fig.g.add(upper);
  for (const o of [fig.torso, fig.head, fig.armL, fig.armR]) { fig.g.remove(o); o.position.y -= 0.88; upper.add(o); }
  const cap = fig.g.children.find((c) => (c as THREE.Mesh).isMesh && c !== fig.legL && c !== fig.legR);
  if (cap) { fig.g.remove(cap); cap.position.y -= 0.88; upper.add(cap); }
  fig.armL.rotation.set(1.35, 0, 0.55); fig.armR.rotation.set(1.45, 0, -0.25); // 銃と標的のある -z へ構える
  // この体は -z が前なので足先を向け直す
  for (const leg of [fig.legL, fig.legR]) (leg.children[0] as THREE.Mesh).geometry.rotateY(Math.PI);
  const rifle = new THREE.Group();
  const bodyR = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.11, 0.85), S.mat.matte("ink"));
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.4, 10), S.mat.metal("stone"));
  barrel.rotation.x = Math.PI / 2; barrel.position.z = -0.6;
  const sight = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.07, 0.16), S.mat.metal("graphite"));
  sight.position.y = 0.09;
  rifle.add(bodyR, barrel, sight);
  rifle.position.set(0.30, 0.50, -0.48); upper.add(rifle);
  S.scene.add(fig.g);
  const drone = new THREE.Group();
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 18), S.mat.glow("coral", 2.2)); drone.add(core);
  for (let k = 0; k < 4; k++) { const a = k / 4 * TAU;
    const rotor = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.02, 8, 24), S.mat.metal("stone"));
    rotor.rotation.x = Math.PI / 2; rotor.position.set(Math.cos(a) * 0.3, 0.06, Math.sin(a) * 0.3); drone.add(rotor); }
  S.scene.add(drone);
  const laserGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
  const laser = new THREE.Line(laserGeo, new THREE.LineBasicMaterial({ color: "#ff6f61", transparent: true, opacity: 0.85 }));
  S.scene.add(laser);
  for (const [x,z,h] of [[-3,-4.5,1.6],[3.2,-5,2.0],[0,-6.5,1.2]] as const) {
    const crate = S.props.block(1.2, h, 1.2, S.mat.matte("#5a5148")); crate.position.set(x, 0, z); S.scene.add(crate);
  }
  S.camera.fov = 40; S.camera.position.set(3.9, 2.6, 4.6); S.target.set(0, 1.3, -1.2);
  return { update(t, on) {
      const p = aimPose(t);
      upper.rotation.y = on ? p.yaw : 0;
      upper.rotation.x = on ? -p.pitch : 0;
      drone.position.set(p.target[0], p.target[1], p.target[2]);
      drone.rotation.y = phase(t, LOOP) * TAU;
      const muzzle = new THREE.Vector3(); barrel.getWorldPosition(muzzle);
      const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(upper.getWorldQuaternion(new THREE.Quaternion()));
      const end = on ? drone.position.clone() : muzzle.clone().addScaledVector(dir, 4.5);
      laserGeo.setFromPoints([muzzle, end]);
    },
    hud(t, on) { const p = aimPose(t); const err = on ? 0 : Math.hypot(p.yaw, p.pitch) * 180 / Math.PI;
      return { tag: on ? "エイムオフセット(上半身で追う)" : "上半身は正面固定", lines: [`ヨー ${fmt.deg(on ? p.yaw * 180 / Math.PI : 0)} · ピッチ ${fmt.deg(on ? p.pitch * 180 / Math.PI : 0)}`, `照準の誤差 ${fmt.deg(err, 1)}`] }; },
    select: [fig.g] };
} };
export default demo;
