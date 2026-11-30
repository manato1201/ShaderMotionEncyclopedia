/* 風の揺れ。床の円い草むら(細い板のインスタンス描画)の上を突風が渡る。脇に立つマネキンは大きさの目安。
   比較の off は「全部が同じ位相で、まっすぐ傾く」、on は「根元を固定して高さの 2 乗で曲げ、位置で遅らせる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createGrass, createWindMaterial } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 6;
const GRID = 60;
const SPACING = 0.058;
const RADIUS = 1.7;

const demo: Demo = {
  id: "wind-sway",
  still: 1.1,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -50, keyElevation: 38, focus: new THREE.Vector3(0, 0.3, 0) });
    const mat = studio.bind(S.track(createWindMaterial({ loop: LOOP, grid: GRID, spacing: SPACING, radius: RADIUS })));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const grass = S.track(createGrass(mat, GRID)); // InstancedMesh の行列の資源も破棄する
    S.scene.add(grass, S.props.mark(RADIUS + 0.12, "teal"));
    const shadow = studio.contactShadow(RADIUS * 1.05, 0.5);
    shadow.position.y = 0.002;

    const fig = S.props.figure();
    fig.position.set(-RADIUS - 0.55, 0, -0.5);
    fig.rotation.y = 0.5;
    S.scene.add(fig);

    S.camera.fov = 34;
    S.camera.position.set(1.2, 1.5, 5.0);
    S.target.set(-0.3, 0.55, 0);

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uSwayOn!.value = on ? 1 : 0;
      },
      hud(_t, on) {
        return {
          tag: on ? "根元固定・位置で遅れる揺れ" : "一斉に、まっすぐ傾く",
          lines: [
            on ? `bend ∝ y² · wave ${fmt.num(u.uWave!.value, 1)} rad/m · jitter ${fmt.num(u.uJitter!.value, 1)}` : "bend ∝ y · 位相は全部同じ",
            `strength ${fmt.num(u.uStrength!.value, 2)} · 突風 ${fmt.num(u.uGusts!.value, 0)} 回 / ${LOOP}s · ${GRID * GRID} 本`,
          ],
        };
      },
      uniforms: [
        { key: "uStrength", label: "曲げの強さ", min: 0, max: 1.2, step: 0.01, value: 0.7, digits: 2, apply: (v) => (u.uStrength!.value = v) },
        { key: "uWave", label: "突風の縞の細かさ", min: 0, max: 6, step: 0.1, value: 2.4, unit: "rad/m", digits: 1, apply: (v) => (u.uWave!.value = v) },
        { key: "uJitter", label: "位置のノイズでずらす", min: 0, max: 4, step: 0.05, value: 1.6, unit: "rad", digits: 2, apply: (v) => (u.uJitter!.value = v) },
      ],
    };
  },
};
export default demo;
