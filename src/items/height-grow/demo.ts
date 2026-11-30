/* 高さで伸びて現れる。柱 2 本・門形の枠・角丸の箱が、順に床から生え、最後にまとめて沈む。
   比較の off は「透明度で一様に出す」、on は「高さのしきい値を上げ、切り口の帯を光らせる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { clamp, ease } from "../../kit/math";
import { applyGrow, createGrowShared, type GrowShared } from "./three";
import type { Demo } from "../../demos/types";

const GROW = 1.4; // 1 つが伸びきるまで(秒)
const STAGGER = 0.35; // 次が始まるまで(秒)。6 秒のループに収まるよう、沈み終わりは 5.95 秒

/** i 番目の物の進み具合 0..1(伸びる → 保つ → 沈む) */
export function growProgress(t: number, i: number): number {
  const up = ease.inOutCubic(clamp((t - 0.2 - STAGGER * i) / GROW));
  const down = ease.inOutCubic(clamp((t - 4.3 - 0.15 * i) / 1.2));
  return up * (1 - down);
}

const demo: Demo = {
  id: "height-grow",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 44, focus: new THREE.Vector3(0, 1, 0) });
    S.scene.add(S.props.mark(2.5, "amber"));

    const things: { obj: THREE.Object3D; shared: GrowShared; height: number }[] = [];
    const add = (obj: THREE.Object3D, x: number, z: number, shadowR: number) => {
      obj.position.set(x, 0.004, z); // 底を床から少し浮かせる(切り口から見える底の内側が床と重ならないように)
      S.scene.add(obj);
      obj.updateMatrixWorld(true);
      const height = new THREE.Box3().setFromObject(obj).max.y;
      const shared = createGrowShared();
      for (const m of applyGrow(obj, shared)) studio.bind(m);
      const sh = studio.contactShadow(shadowR, 0.55);
      sh.position.set(x, 0.002, z);
      things.push({ obj, shared, height });
    };
    add(S.props.column(2.4), -1.55, 0.1, 0.55);
    add(S.props.gantry(1.9, 2.1, "amber"), 0, -0.5, 1.2);
    add(S.props.column(1.8), 1.5, 0.25, 0.5);
    add(S.props.block(0.6, 0.8, 0.6), 0.55, 1.0, 0.5);

    S.camera.fov = 34;
    S.camera.position.set(1.2, 2.3, 6.2);
    S.target.set(0, 1.0, 0);
    const lab = things[0]!.shared;

    return {
      update(t, on) {
        things.forEach((th, i) => {
          const p = growProgress(t, i);
          const band = lab.uBand.value;
          th.shared.uProgress.value = p;
          // 帯の幅ぶん先まで進め、伸びきったときに帯が上の端の外へ抜けるようにする
          th.shared.uCut.value = p * (th.height + band * 1.2) - (1 - p) * 0.01;
          th.shared.uFade.value = on ? 0 : 1;
          th.shared.uBand.value = band;
          th.shared.uGlow.value = lab.uGlow.value;
        });
      },
      hud(t, on) {
        const ps = things.map((_, i) => growProgress(t, i));
        return {
          tag: on ? "高さで切って伸ばす(切り口が光る)" : "透明度で一様に出す",
          lines: [
            `progress ${ps.map((p) => fmt.num(p)).join(" / ")}`,
            on ? `cut = progress × (高さ + 帯) · band ${fmt.num(lab.uBand.value, 2)} m` : "alpha = progress",
          ],
        };
      },
      // 選択の輪郭線は切る前の形で描かれるので、伸びる物は選ばない
      uniforms: [
        { key: "uBand", label: "光る帯の幅", min: 0, max: 0.4, step: 0.005, value: 0.12, unit: "m", digits: 3, apply: (v) => (lab.uBand.value = v) },
        { key: "uGlow", label: "帯の明るさ", min: 0, max: 10, step: 0.1, value: 4, digits: 1, apply: (v) => (lab.uGlow.value = v) },
      ],
    };
  },
};
export default demo;
