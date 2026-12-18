import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { phase, rng, TAU } from "../../kit/math";
import { LOOP, glidePose } from "./three";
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

const demo: Demo = { id: "gliding", still: 1.0, setup(S) {
  S.studio({ floor: "plain", keyAzimuth: -40, keyElevation: 48, fogNear: 12, fogFar: 34, focus: new THREE.Vector3(0,1.6,0) });
  const fig = makeFigure(S, "#3a6ea8");
  fig.g.rotation.x = 0.28; fig.g.scale.setScalar(1.3); S.scene.add(fig.g);
  // マント: 波打つ布の板を背後に広げる
  const capeGeo = new THREE.PlaneGeometry(2.7, 1.45, 24, 12);
  const capeBase = (capeGeo.attributes.position!.array as Float32Array).slice();
  const cape = new THREE.Mesh(capeGeo, new THREE.MeshStandardMaterial({ color: "#d84f35", roughness: 0.75, side: THREE.DoubleSide }));
  cape.position.set(0, 1.38, -0.40); cape.rotation.x = -0.92; cape.castShadow = true; fig.g.add(cape);
  // 下を流れる屋根と木
  const movers: { o: THREE.Object3D; x: number; z: number }[] = [];
  const seed = rng(23);
  for (let i = 0; i < 26; i++) {
    const x = (seed() - 0.5) * 11, z = -seed() * 30;
    let o: THREE.Object3D;
    if (i % 2 === 0) { o = S.props.block(1.1 + seed(), 0.8 + seed() * 0.9, 1.1, S.mat.matte(i % 4 ? "#5a5148" : "#6a5a4a"));
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.85, 0.5, 4), S.mat.matte("#8a4a3a"));
      roof.position.y = 1.15; roof.rotation.y = Math.PI / 4; o.add(roof); }
    else { o = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.5, 14), S.mat.matte("#2c4a34")); o.position.y = 0.75; }
    o.position.x = x; S.scene.add(o); movers.push({ o, x, z });
  }
  // 雲(高度の手がかり)と風の筋(前進の手がかり)
  const clouds: THREE.Group[] = [];
  const cloudMat = S.mat.matte("#cfd8e2");
  for (let i = 0; i < 7; i++) {
    const cloud = new THREE.Group();
    for (let k = 0; k < 3; k++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.55 - k * 0.12, 20, 14), cloudMat);
      puff.position.set(k * 0.55 - 0.55, k % 2 * 0.12, 0);
      puff.scale.y = 0.45;
      cloud.add(puff);
    }
    cloud.position.set((seed() - 0.5) * 10, 0.7 + seed() * 0.9, -seed() * 24);
    S.scene.add(cloud);
    clouds.push(cloud);
  }
  const streaks: THREE.Mesh[] = [];
  const streakMat = new THREE.MeshBasicMaterial({ color: "#dfeaf2", transparent: true, opacity: 0.4, depthWrite: false });
  for (let i = 0; i < 14; i++) {
    const len = 0.8 + seed() * 0.9;
    const streak = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, len, 6), streakMat);
    streak.rotation.x = Math.PI / 2;
    streak.position.set((seed() - 0.5) * 5.5, 1.1 + seed() * 2.2, -seed() * 14);
    if (Math.abs(streak.position.x) < 1.1) streak.position.x += Math.sign(streak.position.x || 1) * 1.3;
    S.scene.add(streak);
    streaks.push(streak);
  }
  S.camera.fov = 42; S.camera.position.set(1.9, 2.9, 4.6); S.target.set(0, 2.1, -0.5);
  return { update(t, on) {
      const p = glidePose(t, on), u = phase(t, LOOP);
      fig.g.position.set(Math.sin(u * TAU * 2) * 0.35 * p.spread, p.y - 1.15, 0);
      fig.g.rotation.set(p.pitch, Math.PI, p.bank);
      fig.armL.rotation.z = 1.45 * p.spread + 0.1; fig.armR.rotation.z = -1.45 * p.spread - 0.1;
      fig.armL.rotation.x = fig.armR.rotation.x = on ? 0.25 : Math.sin(t * 9) * 0.9;
      fig.legL.rotation.x = on ? -0.18 : Math.sin(t * 11) * 0.8;
      fig.legR.rotation.x = on ? -0.1 : -Math.sin(t * 11) * 0.8;
      cape.scale.set(0.35 + p.spread * 0.65, 0.4 + p.spread * 0.6, 1);
      const arr = capeGeo.attributes.position!.array as Float32Array;
      for (let i = 0; i < arr.length; i += 3) {
        const bx = capeBase[i]!, by = capeBase[i + 1]!;
        arr[i + 2] = Math.sin(bx * 4.0 + u * TAU * 4) * 0.07 * p.spread + Math.sin(by * 5.0 - u * TAU * 2) * 0.04;
      }
      capeGeo.attributes.position!.needsUpdate = true; capeGeo.computeVertexNormals();
      const speed = on ? 3.75 : 1.4;
      for (const m of movers) { const z = ((m.z + t * speed) % 30 + 30) % 30 - 28; m.o.position.z = z; m.o.position.x = m.x; }
      clouds.forEach((cloud, i) => { cloud.position.z = ((i * -3.7 + t * speed * 0.85) % 23 + 23) % 23 - 24; });
      streaks.forEach((streak, i) => {
        streak.position.z = ((i * -1.13 + t * (on ? 7.5 : 3.0)) % 15 + 15) % 15 - 14.5;
        streak.visible = on;
      });
    },
    hud(t, on) { const p = glidePose(t, on); return { tag: on ? "滑空(マントを広げる)" : "落下(翼を畳む)", lines: [`高度 ${fmt.num(p.y)}m · バンク ${fmt.deg(p.bank * 180 / Math.PI)}`, `前進速度 ${on ? "14.0" : "3.0"}m/s 相当`] }; },
    select: [fig.g] };
} };
export default demo;
