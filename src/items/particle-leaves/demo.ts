/* 落ち葉の粒子(ひらひらと舞い落ちる)。比較の off は「水平のまま落ちる板」、on は「回りながら舞い落ちる葉」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createParticleLeavesMaterial, createParticleLeavesMesh } from "./three";
import { autumnTree, leafLitter } from "../../kit/dressing";
import type { Demo } from "../../demos/types";

const COUNT = 240;

const demo: Demo = {
  id: "particle-leaves",
  still: 2.6,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 46, floor: "plain", focus: new THREE.Vector3(0, 1.3, 0) });
    const tree = autumnTree(3.1);
    tree.position.set(-1.4, 0, -0.6);
    S.scene.add(tree, S.track(leafLitter(1300, 2.0, 0.1, 0.1)));
    const mat = studio.bind(S.track(createParticleLeavesMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const main = S.track(createParticleLeavesMesh(mat, COUNT));
    S.scene.add(main);

    S.camera.fov = 36;
    S.camera.position.set(2.7, 2.0, 4.9);
    S.target.set(0, 1.5, 0);

    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;

      },
      hud(_t, on) {
        return {
          tag: on ? "回りながら舞い落ちる葉" : "水平のまま落ちる板",
          lines: [
            `回転倍率 ${fmt.num(u.uFlutter!.value)} · 横揺れ倍率 ${fmt.num(u.uSway!.value)} · 240 葉`,
            on ? `回転 ${fmt.num(2 * u.uFlutter!.value, 1)} 周 / 寿命 · 横揺れ ${fmt.num(0.35 * u.uSway!.value)}m` : "回転なし · 横揺れなし",
          ],
        };
      },
      uniforms: [
        { key: "uFlutter", label: "回転の速さの倍率", min: 0.0, max: 2.0, step: 0.01, value: 1.0, digits: 2, apply: (v) => (u.uFlutter!.value = v) },
        { key: "uSway", label: "横揺れの大きさの倍率", min: 0.0, max: 2.0, step: 0.01, value: 1.0, digits: 2, apply: (v) => (u.uSway!.value = v) },
      ],
    };
  },
};
export default demo;
