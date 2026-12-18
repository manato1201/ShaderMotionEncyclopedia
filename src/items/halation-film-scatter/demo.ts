/* ハレーション(明部の赤い暈)。夜の街灯の明部の周りに、フィルム撮影特有の
   赤橙色の暈が広がる。off は白い小さな光だけの素の明部。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createNightStreet, halationState } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "halation-film-scatter",
  still: 1.2,
  setup(S) {
    S.studio({
      keyIntensity: 0.35, rim: 0.4, env: 0.06, floor: "plain",
      focus: new THREE.Vector3(0, 1.4, -0.4),
    });
    const street = createNightStreet();
    S.scene.add(street.group);
    S.camera.fov = 38;
    S.camera.position.set(2.4, 2.0, 5.6);
    S.target.set(-0.2, 1.55, -0.5);
    return {
      update(t, on) {
        street.update(t, on);
      },
      hud(t, on) {
        const s = halationState(t, on);
        return {
          tag: on ? "明部の周りに赤橙の暈" : "白い光だけ・暈なし",
          lines: [
            `暈の半径 ${fmt.num(s.haloRadius)} m · 濃さ ${fmt.pct(s.haloOpacity)}`,
            `灯りの強さ ${fmt.pct(s.lamp)}`,
          ],
        };
      },
      select: [street.group],
    };
  },
};
export default demo;
