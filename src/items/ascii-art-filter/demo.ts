/* アスキーアート。谷の風景を、明るさで選んだ文字の濃淡に置き換える。
   比較の off は「元の風景の絵」、on は「文字の濃淡で描く」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { pictureTexture } from "../../kit/scenery";
import { paintValley } from "../../kit/scenery";
import { LOOP, createMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "ascii-art-filter",
  still: 2.0,
  setup(S) {
    S.studio({ floor: "plain", keyIntensity: 1.4, focus: new THREE.Vector3(0, 1.6, 0) });
    const picture = S.track(pictureTexture(paintValley(), false));
    const mat = S.track(createMaterial(picture));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.25), mat);
    plate.position.y = 1.68;
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(5.2 + 0.14, 3.25 + 0.14, 0.07),
      S.mat.matte("graphite"),
    );
    frame.position.set(0, 1.68, -0.055);
    frame.castShadow = true;
    frame.receiveShadow = true;
    S.scene.add(plate, frame);

    S.camera.fov = 36;
    S.camera.position.set(0, 1.8, 5.6);
    S.target.set(0, 1.62, 0);

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        return {
          tag: on ? "文字の濃淡で描く" : "元の風景の絵",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · 走査の帯が横切る`,
            on ? `セル ${fmt.num(u.uCells!.value, 0)} × ${fmt.num(u.uCells!.value / 1.6, 0)} · 6 段階` : "効果なし",
          ],
        };
      },
      select: [plate],
      uniforms: [
        // 下限でも文字が読める濃さにしておく(0 だと暗い紙だけになる)
        { key: "uAmount", label: "文字の濃さ", min: 0.55, max: 1, step: 0.05, value: 1, digits: 2, apply: (v) => (u.uAmount!.value = v) },
        { key: "uCells", label: "横のセル数", min: 40, max: 140, step: 4, value: 76, digits: 0, apply: (v) => (u.uCells!.value = v) },
      ],
    };
  },
};
export default demo;
