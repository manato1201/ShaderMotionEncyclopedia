import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { rng, TAU } from "../../kit/math";
import { impactPose } from "./three";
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

const demo: Demo = { id: "impact-frame", still: 2.8, setup(S) {
  S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 48, fogNear: 10, fogFar: 24, focus: new THREE.Vector3(0.3,1.1,0) });
  const backdrop: THREE.Mesh<THREE.PlaneGeometry, THREE.Material> = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), S.mat.matte("#23262c"));
  backdrop.position.set(0, 2.4, -3.4); S.scene.add(backdrop);
  const fig = makeFigure(S, "#c83a32"); fig.g.rotation.y = Math.PI / 2 - 0.25; S.scene.add(fig.g);
  const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(0.85, 1), S.mat.matte("#6a6f76"));
  rock.position.set(1.55, 0.95, 0); rock.scale.y = 1.15; rock.castShadow = rock.receiveShadow = true; S.scene.add(rock);
  const crackMat = S.mat.glow("#ffb056", 2.0);
  const cracks: THREE.Mesh[] = [];
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU;
    const crack = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.025, 0.025), crackMat);
    crack.position.set(0.95 + Math.cos(a) * 0.22, 1.25 + Math.sin(a) * 0.22, 0.55);
    crack.rotation.z = a; crack.visible = false; S.scene.add(crack); cracks.push(crack); }
  // 放射線(静止中だけ)
  const rays = new THREE.Group();
  for (let k = 0; k < 28; k++) { const a = k / 28 * TAU;
    const len = 1.2 + (k % 3) * 0.55;
    const ray = new THREE.Mesh(new THREE.BoxGeometry(len, 0.035, 0.02), S.mat.matte("ink"));
    ray.position.set(0.95 + Math.cos(a) * (0.45 + len / 2), 1.25 + Math.sin(a) * (0.45 + len / 2), -0.4);
    ray.rotation.z = a; rays.add(ray); }
  rays.visible = false; S.scene.add(rays);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 10, 64), S.mat.glow("#ffffff", 2.4));
  ring.position.set(0.95, 1.25, 0.3); ring.visible = false; S.scene.add(ring);
  const N = 26, seed = rng(53), debrisBase: number[][] = [];
  const debris = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.09), S.mat.matte("#7a7f86"), N);
  S.track(debris); // InstancedMesh の行列バッファはビューアが拾わないので登録する
  for (let i = 0; i < N; i++) debrisBase.push([(seed() - 0.2) * 2.2, seed() * 1.8 + 0.4, (seed() - 0.5) * 1.6, seed() * TAU]);
  S.scene.add(debris);
  const dummy = new THREE.Object3D();
  const white = new THREE.MeshBasicMaterial({ color: "#f4f6f8" });
  const dark = backdrop.material as THREE.Material;
  S.camera.fov = 40; S.camera.position.set(0.4, 1.9, 6.0); S.target.set(0.45, 1.15, 0);
  return { update(t, on) {
      const p = impactPose(t, on);
      fig.g.position.x = p.bodyX;
      fig.g.rotation.z = -p.punch * 0.16;
      fig.armR.rotation.x = -1.55 * Math.max(p.punch, 0) + Math.min(p.punch, 0) * 0.9;
      fig.armR.rotation.z = -0.15;
      fig.armL.rotation.x = 0.7 - p.punch * 0.5; fig.armL.rotation.z = 0.6;
      fig.legL.rotation.x = -0.55; fig.legR.rotation.x = 0.65;
      fig.legL.rotation.z = 0.18; fig.legR.rotation.z = -0.18;
      backdrop.material = p.freeze ? white : dark;
      rays.visible = p.freeze;
      ring.visible = p.freeze;
      const rr = 0.3 + p.ring * 1.3; ring.scale.set(rr, rr, 1);
      for (const c of cracks) c.visible = p.debris > 0.02 || p.freeze;
      rock.position.x = 1.55 + p.debris * 0.18;
      rock.rotation.z = -p.debris * 0.10;
      for (let i = 0; i < N; i++) { const b = debrisBase[i]!;
        const d = p.freeze ? 0.38 : p.debris;
        dummy.position.set(0.95 + b[0]! * d, 1.25 + b[1]! * d - d * d * 1.5, b[2]! * d);
        dummy.rotation.set(b[3]! + d * 4, b[3]!, 0);
        dummy.scale.setScalar(p.freeze || p.debris > 0 ? 1 : 0.001);
        dummy.updateMatrix(); debris.setMatrixAt(i, dummy.matrix); }
      debris.instanceMatrix.needsUpdate = true;
    },
    hud(t, on) { const p = impactPose(t, on);
      return { tag: p.freeze ? "インパクトフレーム(反転・静止)" : on ? "打撃の前後" : "止まらずに殴り抜ける",
        lines: [`静止 ${p.freeze ? "0.55s 中" : "なし"} · 拳の伸び ${fmt.pct(Math.max(p.punch, 0))}`, `破片の飛散 ${fmt.pct(p.debris)} · リング半径 ${fmt.num(0.3 + p.ring * 1.3)}`] }; },
    select: [fig.g, rock] };
} };
export default demo;
