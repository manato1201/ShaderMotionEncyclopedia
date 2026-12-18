/* 垂れる布の曲げ拘束。竿から垂れるカーテンが風で揺れる。
   on は曲げ拘束があり折れ目がなめらかな波になる。
   off は曲げ拘束がなく、鋭く折れて裾がくしゃっと持ち上がる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createHangingCloth, clothState, CLOTH_H } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "cloth-bending-vs-stretch-constraints",
  still: 2.2,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.4, 0), floor: "plain" });
    const gantry = S.props.gantry(3.0, 2.45, "coral");
    S.scene.add(gantry);
    const cloth = createHangingCloth();
    cloth.group.position.y = 2.45 - 0.06 - CLOTH_H / 2;
    S.scene.add(cloth.group);
    S.camera.fov = 36;
    S.camera.position.set(2.5, 1.9, 4.7);
    S.target.set(0, 1.4, 0);
    return {
      update(t, on) {
        cloth.update(t, on);
      },
      hud(t, on) {
        const s = clothState(t, on);
        return {
          tag: on ? "曲げ拘束あり・なめらかに垂れる" : "曲げ拘束なし・鋭く折れる",
          lines: [
            `折れ目の振幅 ${fmt.num(s.foldAmp)} m · 形 ${s.sharpness}`,
            `風の揺れ ${fmt.num(s.sway)} · 伸縮はどちらも保持`,
          ],
        };
      },
      select: [cloth.group],
    };
  },
};
export default demo;
