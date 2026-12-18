/* 地形の斜面ブレンド。稜線のある山のジオラマ: 緩い面に松が立ち、急な崖だけ岩肌になる。
   比較の off は「崖まで草」(岩マスクなし)。 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { fmt } from "../../kit/hud";
import { hash1, mod, rng } from "../../kit/math";
import {
  LOOP, cloudTexture, createTerrainSlopeBlendMaterial, fbm2, pineGeometries,
  rockGeometry, skyDome, terrainGeometry,
} from "./three";
import type { Demo } from "../../demos/types";

const PINES = 90;
const ROCKS = 26;

/** 山の高さ: 稜線ノイズを 2 乗して尖らせ、縁で 0 に落とす */
function height(x: number, z: number): number {
  const ridge = 1 - Math.abs(fbm2(x * 0.34 + 4, z * 0.34 + 9, 4) * 2 - 1);
  const peak = Math.exp(-((x + 1.4) ** 2 + (z + 0.6) ** 2) / 7.5);
  const fall = Math.max(0, 1 - Math.max(Math.abs(x) / 5.2, Math.abs(z) / 3.9) ** 3);
  return (Math.pow(ridge, 2.1) * 1.9 + peak * 2.0) * fall + fbm2(x * 0.8, z * 0.8, 3) * 0.22 * fall;
}
function slopeAt(x: number, z: number): number {
  const e = 0.09;
  const dx = (height(x + e, z) - height(x - e, z)) / (2 * e);
  const dz = (height(x, z + e) - height(x, z - e)) / (2 * e);
  return 1 - 1 / Math.sqrt(1 + dx * dx + dz * dz);
}

const demo: Demo = {
  id: "terrain-slope-blend",
  still: 1.4,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -42, keyElevation: 46, env: 0.25, fogNear: 13, fogFar: 34, focus: new THREE.Vector3(0, 0.8, 0) });
    S.scene.add(S.track(skyDome("#4d8fc4", "#dcebf2")));
    S.scene.fog = new THREE.Fog("#cfe0ea", 13, 34);
    // 土台のスラブと地形(主役)
    const slab = new THREE.Mesh(new RoundedBoxGeometry(10.6, 0.5, 8.1, 3, 0.09), S.mat.matte("#4a3b2c"));
    slab.position.y = -0.27;
    slab.receiveShadow = true;
    S.scene.add(slab);
    const mat = studio.bind(S.track(createTerrainSlopeBlendMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const terrain = new THREE.Mesh(S.track(terrainGeometry(10.4, 7.9, 190, 145, height)), mat);
    terrain.position.y = 0.01;
    terrain.castShadow = terrain.receiveShadow = true;
    S.scene.add(terrain);
    studio.contactShadow(5.6, 0.42);
    // 松: 緩い斜面にだけ立てる(配置も斜面マスクの考え方)
    const pine = pineGeometries();
    const trunks = new THREE.InstancedMesh(S.track(pine.trunk), S.mat.matte("#4c3826"), PINES);
    S.track(trunks);
    const crowns = new THREE.InstancedMesh(
      S.track(pine.foliage),
      S.track(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.92, flatShading: true })),
      PINES,
    );
    S.track(crowns);
    const rand = rng(7101);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    const col = new THREE.Color();
    let placed = 0, guard = 0;
    while (placed < PINES && guard++ < 4000) {
      const x = (rand() - 0.5) * 9.6, z = (rand() - 0.5) * 7.1;
      const h = height(x, z);
      if (slopeAt(x, z) > 0.30 || h > 1.55 || h < 0.05) continue;
      const s = 0.42 + rand() * 0.5;
      e.set((rand() - 0.5) * 0.07, rand() * Math.PI * 2, (rand() - 0.5) * 0.07);
      q.setFromEuler(e);
      m4.compose(new THREE.Vector3(x, h - 0.02, z), q, new THREE.Vector3(s, s * (0.9 + rand() * 0.35), s));
      trunks.setMatrixAt(placed, m4);
      crowns.setMatrixAt(placed, m4);
      crowns.setColorAt(placed, col.setHSL(0.30 + rand() * 0.04, 0.5, 0.028 + rand() * 0.03));
      placed++;
    }
    trunks.count = crowns.count = placed;
    trunks.castShadow = crowns.castShadow = true;
    S.scene.add(trunks, crowns);
    // 岩: 急な所の足元に転がす
    const rocks = new THREE.InstancedMesh(
      S.track(rockGeometry(5)),
      S.track(new THREE.MeshStandardMaterial({ color: "#7d766c", roughness: 0.95, flatShading: true })),
      ROCKS,
    );
    S.track(rocks);
    placed = 0; guard = 0;
    while (placed < ROCKS && guard++ < 3000) {
      const x = (rand() - 0.5) * 9.4, z = (rand() - 0.5) * 6.9;
      if (slopeAt(x, z) < 0.18) continue;
      const s = 0.10 + rand() * 0.30;
      e.set(rand() * 3, rand() * 3, rand() * 3);
      q.setFromEuler(e);
      m4.compose(new THREE.Vector3(x, height(x, z) + s * 0.25, z), q, new THREE.Vector3(s, s * 0.8, s));
      rocks.setMatrixAt(placed++, m4);
    }
    rocks.count = placed;
    rocks.castShadow = rocks.receiveShadow = true;
    S.scene.add(rocks);
    // 雲: ゆっくり流れる
    const cloudTex = S.track(cloudTexture(11));
    const clouds: THREE.Sprite[] = [];
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, opacity: 0.85, depthWrite: false, fog: false }));
      const w = 4.5 + hash1(i, 31) * 4;
      sp.scale.set(w, w * 0.42, 1);
      sp.position.set(-9 + i * 3.6, 4.4 + hash1(i, 32) * 1.6, -8.5 - hash1(i, 33) * 3);
      clouds.push(sp);
      S.scene.add(sp);
    }
    S.camera.fov = 36;
    S.camera.position.set(6.1, 3.7, 8.9);
    S.target.set(-0.2, 0.85, -0.2);
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        for (let i = 0; i < clouds.length; i++) {
          const base = -11 + i * 4.2;
          clouds[i]!.position.x = mod(base + t * 0.32 + 11, 22) - 11;
        }
      },
      hud(t, on) {
        return {
          tag: on ? "急な斜面だけ岩肌" : "崖まで草で覆われる",
          lines: [
            `t ${fmt.sec(mod(t, LOOP))} / ${LOOP}s · slope しきい値 ${fmt.num(u.uSlope!.value)}`,
            on ? `breakup ${fmt.num(u.uBreakup!.value)} · 松 ${PINES} 本は緩斜面のみ` : "rock マスク 0",
          ],
        };
      },
      select: [terrain],
      uniforms: [
        { key: "uSlope", label: "岩になる斜面のしきい値", min: 0.12, max: 0.75, step: 0.01, value: 0.36, digits: 2, apply: (v) => (u.uSlope!.value = v) },
        { key: "uBreakup", label: "境界をノイズで崩す量", min: 0, max: 1.6, step: 0.05, value: 0.55, digits: 2, apply: (v) => (u.uBreakup!.value = v) },
      ],
    };
  },
};
export default demo;
