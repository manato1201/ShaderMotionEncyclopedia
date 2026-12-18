/* 髪の二重ハイライト(マルシュナー)。長い髪に表面反射の白い帯と、
   毛の内部を通る色の付いた帯がずれて 2 本現れ、光が回ると移動する。
   off は帯が 1 本だけの単純な艶。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createLongHair, hairState } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "marschner-hair-lobes",
  still: 1.0,   // 白い帯と色の帯が離れて並ぶ瞬間
  setup(S) {
    S.studio({
      keyIntensity: 0.45, rim: 0.35, env: 0.03, floor: "plain",
      focus: new THREE.Vector3(0, 1.3, 0),
    });
    const hair = createLongHair();
    hair.group.position.y = 0.25;
    hair.group.scale.setScalar(1.12);
    S.scene.add(hair.group);
    S.camera.fov = 34;
    S.camera.position.set(0.95, 1.9, 3.15);
    S.target.set(0, 1.58, 0);
    return {
      update(t, on) {
        hair.update(t, on);
      },
      hud(t, on) {
        const s = hairState(t);
        return {
          tag: on ? "白い帯と色の帯がずれて 2 本" : "帯が 1 本だけの艶",
          lines: [
            `光の回り込み ${fmt.deg(s.lightDeg)} · 逆光の強さ ${fmt.pct(s.backlight)}`,
            on ? `2 本の帯の間隔 ${fmt.num(s.bandShift)} · R + TRT + TT` : "R のみ",
          ],
        };
      },
      select: [hair.group],
    };
  },
};
export default demo;
