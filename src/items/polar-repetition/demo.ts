/* 輪状配置(放射状の花びら)。同じ花びらを中心の周りに等角度で繰り返すと
   花の形になる。off は同じ花びらを一直線に並べただけの列になる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, lerp, rng } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
const OUTER = 12;
const INNER = 8;

const demo: Demo = {
  id: "polar-repetition",
  still: 1.8,
  setup(S) {
    S.studio({
      floor: "plain", keyAzimuth: -38, keyElevation: 46, fogNear: 14, fogFar: 36,
      focus: new THREE.Vector3(0, 1.7, 0),
    });
    // 花壇と背景の垣根
    const bed = S.props.block(7.6, 0.34, 2.6, S.mat.matte("#4a3626"));
    bed.position.set(0, 0, -0.3);
    S.scene.add(bed);
    const soil = S.props.block(7.3, 0.1, 2.3, S.mat.matte("#33261a"));
    soil.position.set(0, 0.34, -0.3);
    S.scene.add(soil);
    for (let i = 0; i < 9; i++) {
      const bush = new THREE.Mesh(new THREE.SphereGeometry(0.55, 18, 12), S.mat.ceramic(i % 2 ? "#3d6e4a" : "#2e5e3a"));
      bush.scale.set(1.15, 0.8, 0.8);
      bush.position.set(-4 + i, 0.72, -2.15);
      bush.castShadow = true;
      S.scene.add(bush);
    }
    // 周りの小さな花
    const smallRand = rng(41);
    const smallCols = ["#e8c15a", "#e88bb0", "#f2ede2", "#9a8cff"];
    for (let i = 0; i < 34; i++) {
      const x = (smallRand() - 0.5) * 7;
      if (Math.abs(x) < 1.35) continue;
      const z = -1.25 + smallRand() * 1.9;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.42, 6), S.mat.ceramic("#3d6e4a"));
      stem.position.set(x, 0.6, z);
      const headMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 14, 10),
        S.mat.ceramic(smallCols[i % smallCols.length]!),
      );
      headMesh.scale.y = 0.72;
      headMesh.position.set(x, 0.84, z);
      headMesh.castShadow = true;
      S.scene.add(stem, headMesh);
    }

    // 主役の花: 茎と葉
    const flower = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 1.85, 12), S.mat.ceramic("#2e5e3a"));
    stem.position.y = 0.92;
    stem.castShadow = true;
    flower.add(stem);
    for (const s of [-1, 1]) {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 12), S.mat.ceramic("#3d6e4a"));
      leaf.scale.set(1.5, 0.32, 0.62);
      leaf.position.set(s * 0.38, 0.72 + (s > 0 ? 0.22 : 0), 0.05);
      leaf.rotation.z = s * 0.5;
      leaf.castShadow = true;
      flower.add(leaf);
    }
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 2.05, 0.12);
    flower.add(headGroup);
    // 花芯
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.3, 28, 20), S.mat.ceramic("#8a5a2b"));
    center.scale.set(1, 1, 0.55);
    center.castShadow = true;
    headGroup.add(center);
    const seedRand = rng(9);
    for (let i = 0; i < 42; i++) {
      const a = seedRand() * TAU;
      const r = Math.sqrt(seedRand()) * 0.24;
      const seed = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), S.mat.ceramic("#c9a24a"));
      seed.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.15);
      headGroup.add(seed);
    }
    // 花びら(外側 12 枚・内側 8 枚)
    type Petal = { mesh: THREE.Mesh; ring: number; index: number; count: number; len: number };
    const petals: Petal[] = [];
    const petalGeo = new THREE.SphereGeometry(0.5, 20, 14);
    const makeRing = (count: number, len: number, wid: number, color: string, z: number) => {
      for (let i = 0; i < count; i++) {
        const mesh = new THREE.Mesh(petalGeo, S.mat.ceramic(color));
        mesh.scale.set(len, wid, 0.09);
        mesh.castShadow = true;
        mesh.position.z = z;
        headGroup.add(mesh);
        petals.push({ mesh, ring: z, index: i, count, len });
      }
    };
    makeRing(OUTER, 0.92, 0.34, "#f2b63c", -0.06);
    makeRing(INNER, 0.66, 0.27, "#ffd166", 0.02);
    flower.position.set(0, 0.4, -0.25);
    flower.rotation.x = 0.1;
    S.scene.add(flower);

    // 蜂(花の周りを回る)
    const bee = new THREE.Group();
    const beeBody = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 12), S.mat.ceramic("#f2c53c"));
    beeBody.scale.set(1.3, 1, 1);
    bee.add(beeBody);
    for (const dx of [-0.04, 0.05]) {
      const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.028, 8, 20), S.mat.matte("#2c2118"));
      stripe.rotation.y = Math.PI / 2;
      stripe.position.x = dx;
      bee.add(stripe);
    }
    const wings: THREE.Mesh[] = [];
    for (const s of [-1, 1]) {
      const wing = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 14, 8),
        new THREE.MeshBasicMaterial({ color: "#eaf4fc", transparent: true, opacity: 0.55, fog: false }),
      );
      wing.scale.set(1.25, 0.18, 0.6);
      wing.position.set(-0.02, 0.12, s * 0.1);
      wings.push(wing);
      bee.add(wing);
    }
    S.scene.add(bee);

    S.camera.fov = 38;
    S.camera.position.set(0.55, 2.5, 5.4);
    S.target.set(0, 2.15, -0.2);

    return {
      update(t, on) {
        const a = (t / LOOP) * TAU;
        // 花は風に揺れ、頭がゆっくり回る(1 ループで 1 回転して一致)
        flower.rotation.z = Math.sin(a * 2) * 0.035;
        headGroup.rotation.z = on ? a : 0;
        for (const p of petals) {
          if (on) {
            // 中心の周りに等角度で配置
            const ang = (p.index / p.count) * TAU + (p.count === INNER ? TAU / (INNER * 2) : 0);
            const dist = 0.24 + p.len * 0.42;
            p.mesh.position.set(Math.cos(ang) * dist, Math.sin(ang) * dist, p.ring);
            p.mesh.rotation.z = ang;
          } else {
            // 同じ花びらを横一列に並べる
            const row = p.count === OUTER ? 0.52 : -0.55;
            const x = lerp(-2.35, 2.35, p.count === 1 ? 0.5 : p.index / (p.count - 1));
            p.mesh.position.set(x, row, p.ring);
            p.mesh.rotation.z = Math.PI / 2;
          }
        }
        center.visible = on;
        // 蜂は花芯の周りを回る
        const beeA = a * 2;
        bee.position.set(Math.cos(beeA) * 1.15, 2.75 + Math.sin(a * 6) * 0.14, 0.55 + Math.sin(beeA) * 0.4);
        bee.rotation.y = -beeA;
        for (let i = 0; i < wings.length; i++) {
          wings[i]!.rotation.x = Math.sin(t * 55 + i * Math.PI) * 0.75;
        }
      },
      hud(t, on) {
        return {
          tag: on ? "等角度で輪になる花びら" : "一直線に並べた花びら",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            on
              ? `外側 ${OUTER} 枚 × ${fmt.deg(360 / OUTER)} · 内側 ${INNER} 枚 × ${fmt.deg(360 / INNER)}`
              : `花びら ${OUTER + INNER} 枚を横一列に配置`,
          ],
        };
      },
      select: [headGroup],
    };
  },
};
export default demo;
