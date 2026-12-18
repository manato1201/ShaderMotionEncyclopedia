/* 影の縞(アクネ)とバイアス。屋根の斜面に縞が出るかどうかを見る。
   比較の off は「バイアスなしで縞が出る」、on は「バイアスで縞が消える」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, createShadowAcne } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "shadow-bias-acne",
  still: 2.0,
  setup(S) {
    S.studio({
      floor: "plain",
      keyAzimuth: -42,
      keyElevation: 40,
      keyIntensity: 2.8,
      focus: new THREE.Vector3(0, 1.3, -0.4),
      shadowExtent: 6,
    });
    const subject = createShadowAcne() as ReturnType<typeof createShadowAcne> & {
      setLabBias(v: number): void;
    };
    S.scene.add(subject.group);

    S.camera.fov = 37;
    S.camera.position.set(1.15, 2.75, 5.3);
    S.target.set(0, 1.35, -0.5);

    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        const bias = subject.state.bias;
        const note =
          bias < 0.05 ? "斜面に縞状の影が出ている"
          : bias > 0.3 ? "球の影が離れて浮いている"
          : "左は縞が残り、右は縞が消えて球の影だけが残る";
        return {
          tag: on ? "バイアスで縞が消える" : "バイアスなしで縞が出る",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s · バイアス ${fmt.num(bias)}`,
            note,
          ],
        };
      },
      select: [subject.group],
      uniforms: [
        { key: "uBias", label: "影のバイアス", min: 0, max: 0.6, step: 0.01, value: 0.18, digits: 2, apply: (v) => subject.setLabBias(v) },
      ],
    };
  },
};
export default demo;
