/* 地形ディテールの自動配置(PCG)。丘と道のある草原に、草株・花・岩・茂みをルールで置く。
   比較の off は「同じ数を一様に散らかす」(道の上にも置かれる)。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { hash1, mod, rng } from "../../kit/math";
import {
  LOOP, createTerrainDetailScatterMaterial, fbm2, pineGeometries, rockGeometry,
  skyDome, terrainGeometry, tuftGeometry,
} from "./three";
import type { Demo } from "../../demos/types";
import { bushGeometry } from "../../kit/nature";

function height(x: number, z: number): number {
  const fall = Math.max(0, 1 - Math.max(Math.abs(x) / 5.6, Math.abs(z) / 4.1) ** 3);
  return (fbm2(x * 0.36 + 6, z * 0.36 + 1, 4) * 1.5 + Math.exp(-((x - 2.6) ** 2 + (z + 1.8) ** 2) / 5) * 0.9) * fall;
}
function slopeAt(x: number, z: number): number {
  const e = 0.09;
  const dx = (height(x + e, z) - height(x - e, z)) / (2 * e);
  const dz = (height(x, z + e) - height(x, z - e)) / (2 * e);
  return 1 - 1 / Math.sqrt(1 + dx * dx + dz * dz);
}
const pathZ = (x: number): number => Math.sin(x * 0.55) * 1.15;
const moistAt = (x: number, z: number): number => fbm2(x * 0.42 + 13, z * 0.42 + 13, 4);

type Spot = { x: number; z: number; s: number; rot: number };
/** ルール配置: 格子+ジッターの候補を、斜面・湿り気・道のマスクで間引く */
function ruleSpots(kind: "tuft" | "flower" | "rock" | "bush", count: number, rand: () => number): Spot[] {
  const out: Spot[] = [];
  let guard = 0;
  while (out.length < count && guard++ < count * 60) {
    const x = (rand() - 0.5) * 10.4, z = (rand() - 0.5) * 7.4;
    const pd = Math.abs(z - pathZ(x));
    if (pd < 0.78) continue; // 道は空ける
    const sl = slopeAt(x, z), mo = moistAt(x, z);
    if (kind === "rock" && sl < 0.16) continue;
    if (kind === "flower" && (mo < 0.52 || sl > 0.22)) continue;
    if (kind === "tuft" && sl > 0.34) continue;
    if (kind === "bush" && (sl > 0.26 || mo < 0.42)) continue;
    out.push({ x, z, s: 0.75 + rand() * 0.8, rot: rand() * Math.PI * 2 });
  }
  return out;
}
function randomSpots(count: number, rand: () => number): Spot[] {
  return Array.from({ length: count }, () => ({
    x: (rand() - 0.5) * 10.4, z: (rand() - 0.5) * 7.4,
    s: 0.75 + rand() * 0.8, rot: rand() * Math.PI * 2,
  }));
}

const demo: Demo = {
  id: "terrain-detail-scatter",
  still: 1.5,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -40, keyElevation: 48, env: 0.25, fogNear: 13, fogFar: 34, focus: new THREE.Vector3(0, 0.4, 0) });
    S.scene.add(S.track(skyDome("#5d9ccb", "#e2eee4")));
    S.scene.fog = new THREE.Fog("#d3e4da", 13, 34);
    const mat = studio.bind(S.track(createTerrainDetailScatterMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const terrain = new THREE.Mesh(S.track(terrainGeometry(11.2, 8.2, 170, 125, height)), mat);
    terrain.castShadow = terrain.receiveShadow = true;
    S.scene.add(terrain);
    studio.contactShadow(5.8, 0.4);
    // 配置する物(ルール版とランダム版を両方作り、比較で切り替える)
    const tuftMat = S.track(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.95, side: THREE.DoubleSide }));
    const flowerGeo = new THREE.SphereGeometry(0.04, 8, 6);
    flowerGeo.translate(0, 0.17, 0);
    const kinds = [
      { kind: "tuft" as const, count: 640, geo: S.track(tuftGeometry()), mat: tuftMat, y: 0.0, tint: true },
      { kind: "flower" as const, count: 150, geo: flowerGeo, mat: S.track(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.55 })), y: 0.0, tint: true },
      { kind: "rock" as const, count: 80, geo: S.track(rockGeometry(15)), mat: S.track(new THREE.MeshStandardMaterial({ color: "#7c766b", roughness: 0.95, flatShading: true })), y: 0.05, tint: false },
      { kind: "bush" as const, count: 36, geo: S.track(bushGeometry(31)), mat: S.track(new THREE.MeshStandardMaterial({ color: "#2e5a2c", roughness: 0.95, flatShading: true })), y: 0.16, tint: false },
    ];
    const ruleGroup = new THREE.Group();
    const randGroup = new THREE.Group();
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    const col = new THREE.Color();
    for (const k of kinds) {
      for (const [group, spots] of [
        [ruleGroup, ruleSpots(k.kind, k.count, rng(100 + k.count))],
        [randGroup, randomSpots(k.count, rng(500 + k.count))],
      ] as const) {
        const inst = new THREE.InstancedMesh(k.geo, k.mat, spots.length);
        S.track(inst);
        spots.forEach((sp, i) => {
          const base = k.kind === "rock" ? 0.16 : k.kind === "bush" ? 0.34 : k.kind === "tuft" ? 0.55 : 1;
          e.set(0, sp.rot, 0);
          q.setFromEuler(e);
          m4.compose(
            new THREE.Vector3(sp.x, height(sp.x, sp.z) + k.y * sp.s, sp.z),
            q, new THREE.Vector3(sp.s * base, sp.s * base * (k.kind === "bush" ? 0.72 : 1), sp.s * base),
          );
          inst.setMatrixAt(i, m4);
          if (k.tint) {
            if (k.kind === "flower") col.setHSL([0.13, 0.93, 0.72, 0.0][i % 4]!, 0.78, 0.6);
            else col.setHSL(0.33 + hash1(i, 81) * 0.05, 0.48, 0.10 + hash1(i, 82) * 0.07);
            inst.setColorAt(i, col);
          }
        });
        inst.castShadow = k.kind !== "tuft";
        inst.receiveShadow = true;
        group.add(inst);
      }
    }
    S.scene.add(ruleGroup, randGroup);
    // 松を数本(景色の骨格)
    const pine = pineGeometries();
    const trunks = new THREE.InstancedMesh(S.track(pine.trunk), S.mat.matte("#4c3826"), 7);
    S.track(trunks);
    const crowns = new THREE.InstancedMesh(
      S.track(pine.foliage),
      S.track(new THREE.MeshStandardMaterial({ color: "#2c5527", roughness: 0.92, flatShading: true })),
      7,
    );
    S.track(crowns);
    [[-4.4, -2.9], [-3.6, -3.3], [4.5, -3.0], [3.7, 2.9], [-4.6, 2.6], [1.8, -3.4], [-1.9, 3.2]].forEach(([x, z], i) => {
      const s = 0.85 + hash1(i, 91) * 0.5;
      e.set(0, hash1(i, 92) * 6.28, 0);
      q.setFromEuler(e);
      m4.compose(new THREE.Vector3(x!, height(x!, z!) - 0.03, z!), q, new THREE.Vector3(s, s, s));
      trunks.setMatrixAt(i, m4);
      crowns.setMatrixAt(i, m4);
    });
    trunks.castShadow = crowns.castShadow = true;
    S.scene.add(trunks, crowns);
    // 蝶: 花の上を回る
    const butterflies: THREE.Group[] = [];
    for (let i = 0; i < 3; i++) {
      const b = new THREE.Group();
      const wingMat = S.mat.plastic(["#f2b04e", "#e8e4f2", "#7fb6e8"][i]!);
      for (const s of [-1, 1]) {
        const wing = new THREE.Mesh(new THREE.CircleGeometry(0.07, 10), wingMat);
        wing.scale.set(1, 0.72, 1);
        wing.position.x = s * 0.065;
        wing.rotation.x = -Math.PI / 2;
        wing.name = s < 0 ? "wl" : "wr";
        b.add(wing);
      }
      butterflies.push(b);
      S.scene.add(b);
    }
    S.camera.fov = 37;
    S.camera.position.set(4.9, 3.9, 7.4);
    S.target.set(-0.2, 0.35, -0.3);
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        ruleGroup.visible = on;
        randGroup.visible = !on;
        butterflies.forEach((b, i) => {
          const a = (t / LOOP) * Math.PI * 2 * 2 + i * 2.1;
          const cx = [-2.2, 1.6, 3.4][i]!, cz = [1.8, -1.4, 1.2][i]!;
          b.position.set(cx + Math.cos(a) * 0.85, height(cx, cz) + 0.55 + Math.sin(a * 3) * 0.12, cz + Math.sin(a) * 0.85);
          b.rotation.y = -a;
          const flap = Math.sin(t * 22 + i * 2) * 0.85;
          b.children.forEach((w) => { w.rotation.z = (w.name === "wl" ? 1 : -1) * flap; });
        });
      },
      hud(t, on) {
        return {
          tag: on ? "ルールで置き場所が決まる" : "道の上にも岩と花が散らかる",
          lines: [
            `t ${fmt.sec(mod(t, LOOP))} / ${LOOP}s · 草株 640 · 花 150 · 岩 80`,
            on ? `moisture ${fmt.num(u.uMoisture!.value)} · 道は空ける` : "一様ランダム配置",
          ],
        };
      },
      select: [terrain],
      uniforms: [
        { key: "uMoisture", label: "湿り気マスクの強さ", min: 0, max: 1.4, step: 0.05, value: 0.55, digits: 2, apply: (v) => (u.uMoisture!.value = v) },
        { key: "uPathWidth", label: "道の半分の幅", min: 0.25, max: 1.0, step: 0.05, value: 0.55, unit: "m", digits: 2, apply: (v) => (u.uPathWidth!.value = v) },
      ],
    };
  },
};
export default demo;
