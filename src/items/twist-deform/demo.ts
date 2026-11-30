/* ねじれの変形。低い台座に立つ 3 本の角丸の塔を、頂点シェーダーで高さに比例してねじる。
   比較の off は「ねじらず、全体を中ほどの角度で回すだけ」。塔ごとに少し遅らせる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, deg } from "../../kit/math";
import { createTwistMaterial, twistTowerGeometry } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 6;
const TOWERS = [
  { w: 0.46, h: 2.3, x: 0, z: -0.1, delay: 0 },
  { w: 0.36, h: 1.5, x: -0.72, z: 0.28, delay: 0.25 },
  { w: 0.3, h: 1.0, x: 0.68, z: 0.36, delay: 0.5 },
];

/** ねじれ具合(−1..1)。delay 秒だけ遅らせた正弦 */
const amountAt = (t: number, delay: number) => Math.sin(((t - delay) / LOOP) * TAU);

const demo: Demo = {
  id: "twist-deform",
  still: 1.4,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 46, focus: new THREE.Vector3(0, 1, 0) });
    const ped = S.props.pedestal(1.25, 0.28, "violet");
    S.scene.add(ped, S.props.mark(1.75, "violet"));
    const top = ped.userData.top as number;

    const towers = TOWERS.map((d) => {
      const mat = studio.bind(S.track(createTwistMaterial({ height: d.h })));
      const mesh = new THREE.Mesh(twistTowerGeometry(d.w, d.h), mat);
      mesh.position.set(d.x, top, d.z);
      const sh = studio.contactShadow(d.w * 1.1, 0.6);
      sh.position.set(d.x, top + 0.003, d.z);
      S.scene.add(mesh);
      return { mesh, u: mat.uniforms as Record<string, THREE.IUniform<number>>, delay: d.delay };
    });
    const main = towers[0]!;

    S.camera.fov = 32;
    S.camera.position.set(1.9, 2.4, 5.6);
    S.target.set(0, top + 1.1, 0);

    return {
      update(t, on) {
        for (const tw of towers) {
          tw.u.uAmount!.value = amountAt(t, tw.delay);
          tw.u.uRigid!.value = on ? 0 : 1;
        }
      },
      hud(t, on) {
        const top = deg(main.u.uTwist!.value * amountAt(t, 0));
        return {
          tag: on ? "高さに比例してねじる" : "ねじらず回すだけ",
          lines: [
            on ? `top ${fmt.deg(top)} · angle = k·y` : `rotate ${fmt.deg(top * 0.5)}(全体)`,
            `max ${fmt.deg(deg(main.u.uTwist!.value))} · ${LOOP}s / 1 周`,
          ],
        };
      },
      // 選択の輪郭線は変形前の形で描かれるので、ねじる塔は選ばない
      uniforms: [
        {
          key: "uTwist", label: "頂上の最大角", min: 0, max: Math.PI * 2, step: 0.01, value: Math.PI * 0.75, unit: "rad", digits: 2,
          apply: (v) => { for (const tw of towers) tw.u.uTwist!.value = v; },
        },
      ],
    };
  },
};
export default demo;
