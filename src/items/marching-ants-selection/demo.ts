/* 選択範囲の破線(マーチングアンツ)。夕景の写真の上に、流れる破線の選択枠を重ねる。
   比較の off は「写真のまま」、on は「破線の選択枠が流れる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { pictureTexture } from "../../kit/scenery";
import { paintDusk } from "../../kit/scenery";
import { LOOP, createMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "marching-ants-selection",
  still: 1.5,
  setup(S) {
    S.studio({ floor: "plain", keyIntensity: 1.4, focus: new THREE.Vector3(0, 1.6, 0) });
    const picture = S.track(pictureTexture(paintDusk(), false));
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
          tag: on ? "破線の選択枠が流れる" : "写真のまま",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · 破線が流れる`,
            on ? `破線の細かさ ${fmt.num(u.uDash!.value, 0)} · 枠の外は暗く` : "選択なし",
          ],
        };
      },
      select: [plate],
      uniforms: [
        { key: "uAmount", label: "枠外の暗さ", min: 0, max: 1, step: 0.05, value: 1, digits: 2, apply: (v) => (u.uAmount!.value = v) },
        { key: "uDash", label: "破線の細かさ", min: 4, max: 24, step: 1, value: 14, digits: 0, apply: (v) => (u.uDash!.value = v) },
      ],
    };
  },
};
export default demo;
