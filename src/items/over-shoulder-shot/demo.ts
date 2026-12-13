/* 肩越しの構図(オーバーショルダー)。比較の off は「肩を入れない単独の構図」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { applyPose, poseAt } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "over-shoulder-shot",
  still: 4.0,
  setup(S) {
    S.studio({
      keyAzimuth: -45,
      keyElevation: 48,
      fogNear: 10,
      fogFar: 34,
      shadowExtent: 10,
      focus: new THREE.Vector3(0, 0, -1),
    });

    const fg = S.props.figure("graphite");
    fg.position.set(-0.95, 0, 1.55);
    fg.rotation.y = Math.PI;
    S.scene.add(fg);
    const fig = S.props.figure("bone");
    fig.position.set(0.25, 0, -2.6);
    const mark = S.props.mark(0.62, "amber");
    mark.position.set(0.25, 0.003, -2.6);
    S.scene.add(fig, mark);
    const hero: THREE.Object3D = fig;
    for (let k = 0; k < 3; k++) {
      for (const sx of [-2.2, 2.2]) {
        const c = S.props.column(3.4);
        c.position.set(sx, 0, -4.6 + k * -2.0);
        S.scene.add(c);
      }
    }

    applyPose(S.camera, S.target, poseAt(0, true));

    return {
      update(t, on) {
        applyPose(S.camera, S.target, poseAt(t, on));
        fg.position.x = on ? -0.95 : -3.2;
      },
      hud(t, on) {
        const p = poseAt(t, on);
        return {
          tag: on ? "肩越し(左下に肩と頭)" : "肩を入れない構図",
          lines: [`相手まで ${fmt.num(p.position.distanceTo(p.target))} · FOV 36°`,
            on ? "手前の肩が画面左下に入る" : "肩なし(相手だけが中央)"],
        };
      },
      select: [hero],
      backstage: {
        position: new THREE.Vector3(-9.5, 6.5, 8.5),
        target: new THREE.Vector3(0, 1, -1),
      },
    };
  },
};
export default demo;
