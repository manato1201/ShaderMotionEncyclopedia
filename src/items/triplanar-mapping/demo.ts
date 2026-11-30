/* トライプラナー。大きさも向きもばらばらな角丸の箱を積んだ岩に、1 つの素材で岩肌を貼る。カメラが岩の周りを 1 周する。
   比較の off は「UV で貼る(箱ごとに伸び、面の境で切れる)」、on は「3 方向から投影して混ぜる」。 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createTriplanarMaterial } from "./three";
import type { Demo } from "../../demos/types";

/** [幅, 高さ, 奥行き, x, y(底), z, y 回転, x 傾き, z 傾き] */
const STONES: [number, number, number, number, number, number, number, number, number][] = [
  [1.7, 0.58, 1.25, 0, 0, 0, 0.2, 0, 0],
  [1.15, 0.52, 0.92, -0.12, 0.54, -0.04, -0.35, 0, 0.05],
  [0.74, 0.46, 0.62, 0.08, 1.02, 0.02, 0.5, 0.04, -0.06],
  [0.42, 0.36, 0.4, -0.06, 1.44, 0, 0.15, -0.08, 0.1],
  [0.74, 0.62, 0.68, 1.12, 0, 0.42, 0.7, 0.1, 0],
  [0.48, 0.3, 0.54, -1.08, 0, 0.5, -0.6, 0, 0.06],
];

const demo: Demo = {
  id: "triplanar-mapping",
  still: 1.4,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -45, keyElevation: 46, focus: new THREE.Vector3(0, 0.7, 0) });
    const mat = studio.bind(S.track(createTriplanarMaterial({ dark: "#4a4c50", light: "#b9b3a8" })));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const rock = new THREE.Group();
    for (const [w, h, d, x, y, z, ry, rx, rz] of STONES) {
      const geo = new RoundedBoxGeometry(w, h, d, 6, Math.min(w, h, d) * 0.22);
      geo.translate(0, h / 2, 0);
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.rotation.set(rx, ry, rz);
      m.castShadow = m.receiveShadow = true;
      rock.add(m);
    }
    S.scene.add(rock, S.props.mark(1.7, "amber"));

    S.camera.fov = 32;
    S.target.set(0, 0.68, 0);
    const R = 5.6, Y = 2.3;

    return {
      update(t, on) {
        const a = (t / 12) * TAU + 0.5; // 12 秒で岩の周りを 1 周
        S.camera.position.set(Math.sin(a) * R, Y, Math.cos(a) * R);
        u.uTriplanar!.value = on ? 1 : 0;
      },
      hud(t, on) {
        return {
          tag: on ? "3 方向から投影して法線で混ぜる" : "UV で貼る(箱ごとに 0..1)",
          lines: [
            on ? `w = |N|^${fmt.num(u.uSharp!.value, 1)} / Σ · scale ${fmt.num(u.uScale!.value, 2)}` : "uv × 2(箱の大きさで伸びる)",
            `orbit ${fmt.deg((((t / 12) * 360) % 360 + 360) % 360)} · 箱 ${STONES.length} 個`,
          ],
        };
      },
      select: [rock],
      uniforms: [
        { key: "uScale", label: "模様の細かさ", min: 0.4, max: 4, step: 0.05, value: 2.4, digits: 2, apply: (v) => (u.uScale!.value = v) },
        { key: "uSharp", label: "混ぜ方の鋭さ", min: 1, max: 16, step: 0.5, value: 4, digits: 1, apply: (v) => (u.uSharp!.value = v) },
        { key: "uShowWeights", label: "重みを色で見る", min: 0, max: 1, step: 0.01, value: 0, digits: 2, apply: (v) => (u.uShowWeights!.value = v) },
      ],
    };
  },
};
export default demo;
