import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { wallPose } from "./three";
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

const demo: Demo = { id: "wall-jump", still: 1.5, setup(S) {
  S.studio({ floor: "plain", keyAzimuth: -30, keyElevation: 50, fogNear: 10, fogFar: 24, focus: new THREE.Vector3(0,1.4,0) });
  for (const s of [-1, 1]) {
    const wall = S.props.block(0.45, 4.4, 2.6, S.mat.matte(s < 0 ? "#6a5a4a" : "#5a6a72"));
    wall.position.set(s * 1.32, 0, 0); S.scene.add(wall);
    for (let k = 0; k < 5; k++) { const ledge = S.props.block(0.1, 0.07, 2.6, S.mat.matte("graphite"));
      ledge.position.set(s * 1.08, 0.7 + k * 0.8, 0); S.scene.add(ledge); }
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), S.mat.glow("amber", 2.2));
    lamp.position.set(s * 1.05, 3.6, 0.9); S.scene.add(lamp);
  }
  const back = S.props.block(3.4, 4.4, 0.3, S.mat.matte("#3a3f46")); back.position.set(0, 0, -1.6); S.scene.add(back);
  const fig = makeFigure(S, "#ff6f61"); S.scene.add(fig.g);
  S.camera.fov = 40; S.camera.position.set(0.6, 2.1, 6.4); S.target.set(0, 1.75, 0);
  return { update(t, on) {
      const p = wallPose(t, on);
      fig.g.position.set(p.x, p.y, 0);
      fig.g.rotation.y = on ? p.side * 1.15 : 0.3;
      fig.g.rotation.z = on ? -p.side * 0.18 : 0;
      const kick = p.contact && on ? 1 : 0;
      fig.legL.rotation.x = -0.9 + kick * (p.side < 0 ? 1.3 : -0.4);
      fig.legR.rotation.x = 0.7 + kick * (p.side > 0 ? -1.6 : 0.3);
      fig.armL.rotation.x = Math.sin(t * Math.PI) * 1.1;
      fig.armR.rotation.x = -Math.sin(t * Math.PI) * 1.1;
      fig.armL.rotation.z = 0.5; fig.armR.rotation.z = -0.5;
    },
    hud(t, on) { const p = wallPose(t, on); return { tag: on ? "壁ジャンプ(左右の壁を蹴る)" : "その場で真上に跳ぶ", lines: [`頭の高さ ${fmt.num(p.y + 1.75)}m · 横位置 ${fmt.num(p.x)}`, `接触 ${on && p.contact ? (p.side < 0 ? "左壁" : "右壁") : "空中"}`] }; },
    select: [fig.g] };
} };
export default demo;
