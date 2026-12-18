import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { rng, TAU } from "../../kit/math";
import { runPose } from "./three";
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

const demo: Demo = { id: "speed-lines", still: 2.0, setup(S) {
  S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 48, fogNear: 11, fogFar: 30, focus: new THREE.Vector3(0,1.1,0) });
  const road = S.props.block(3.2, 0.06, 34, S.mat.matte("#33373d")); road.position.set(0, -0.06, -10); S.scene.add(road);
  const posts: THREE.Object3D[] = [];
  for (let i = 0; i < 14; i++) for (const s of [-1, 1]) {
    const post = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 10), S.mat.metal("graphite"));
    pole.position.y = 1.3; post.add(pole);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), S.mat.glow("amber", 2.0));
    lamp.position.y = 2.65; post.add(lamp);
    post.position.x = s * 2.1; S.scene.add(post); posts.push(post);
  }
  const fig = makeFigure(S, "#ffb056"); fig.g.rotation.y = 0.5; S.scene.add(fig.g);
  // 放射状の線: 細長い箱を人物の周囲に置き、後方へ流す
  const N = 90, seed = rng(41), lineBase: { a: number; r: number; z: number; len: number }[] = [];
  const lines = new THREE.InstancedMesh(new THREE.BoxGeometry(0.016, 0.016, 1),
    new THREE.MeshBasicMaterial({ color: "#dff4ff", transparent: true, opacity: 0.85 }), N);
  S.track(lines); // InstancedMesh の行列バッファはビューアが拾わないので登録する
  for (let i = 0; i < N; i++) lineBase.push({ a: seed() * TAU, r: 0.85 + seed() * 1.9, z: seed() * 9, len: 0.6 + seed() * 1.0 });
  S.scene.add(lines);
  const dummy = new THREE.Object3D();
  S.camera.fov = 44; S.camera.position.set(1.7, 1.9, 5.2); S.target.set(0, 1.15, -0.6);
  return { update(t, on) {
      const p = runPose(t, on);
      fig.g.position.y = p.bob; fig.g.rotation.x = p.lean;
      fig.armL.rotation.x = p.swing * 1.25; fig.armR.rotation.x = -p.swing * 1.25;
      fig.legL.rotation.x = -p.swing * 1.35; fig.legR.rotation.x = p.swing * 1.35;
      fig.armL.rotation.z = 0.35; fig.armR.rotation.z = -0.35;
      const speed = on ? 11.7 : 4.5;
      posts.forEach((post, i) => { const lane = Math.floor(i / 2);
        post.position.z = 3 - ((lane * 2.4 + t * speed) % 33.6); });
      lines.visible = on;
      if (on) for (let i = 0; i < N; i++) { const b = lineBase[i]!;
        const z = 2.5 - ((b.z + t * 11.7) % 9);
        dummy.position.set(Math.cos(b.a) * b.r, 1.15 + Math.sin(b.a) * b.r * 0.72, z);
        dummy.scale.set(1, 1, b.len); dummy.rotation.set(0, 0, 0); dummy.updateMatrix();
        lines.setMatrixAt(i, dummy.matrix); }
      lines.instanceMatrix.needsUpdate = true;
    },
    hud(t, on) { const p = runPose(t, on); return { tag: on ? "スピードライン(疾走)" : "線なしで走る", lines: [`速度 ${on ? "42.0" : "16.0"}km/h 相当 · 線 ${on ? N : 0} 本`, `前傾 ${fmt.deg(p.lean * 180 / Math.PI)} · 歩調 3.0歩/s`] }; },
    select: [fig.g] };
} };
export default demo;
