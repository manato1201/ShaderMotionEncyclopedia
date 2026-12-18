/* 雲のパウダー効果。逆光の積雲で、太陽と反対側の縁と薄い尾が暗く落ち、
   明るい中心部と対比するかどうかを見る。
   比較の off は「縁まで一様に明るい」、on は「縁が暗くなり立体感が出る」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createPowderCloud } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "powder-effect-cloud-occlusion",
  still: 2.0,
  setup(S) {
    S.studio({
      floor: "none",
      keyAzimuth: -32,
      keyElevation: 52,
      keyIntensity: 2.0,
      fogNear: 9,
      fogFar: 26,
      focus: new THREE.Vector3(0, 2.0, 0),
    });
    const subject = createPowderCloud();
    S.scene.add(subject.group);

    S.camera.fov = 36;
    S.camera.position.set(0.3, 2.1, 5.9);
    S.target.set(0, 2.0, -0.4);

    const u = subject.material.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "太陽と反対の縁が暗く落ち中心が明るい" : "縁まで一様に明るい",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            on ? `パウダーの強さ ${fmt.num(u.uPowder!.value)} · 太陽と反対側の縁ほど暗い` : "パウダー項なし",
          ],
        };
      },
      select: [subject.group],
      uniforms: [
        { key: "uPowder", label: "縁の暗さ", min: 0, max: 1, step: 0.02, value: 1.0, digits: 2, apply: (v) => (u.uPowder!.value = v) },
      ],
    };
  },
};
export default demo;
