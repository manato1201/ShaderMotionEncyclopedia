/* 斑点模様のスポットノイズ。陶器の花瓶と湯呑みに、葉っぱ状の核を
   ランダムに散らした斑点模様が焼き付く。off は模様のない均一な釉薬。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createSpotVase, SPOT_DENSITY } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "spot-noise",
  still: 1.6,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.3, 0), floor: "plain" });
    const pedestal = S.props.pedestal(1.15, 0.36, "teal");
    S.scene.add(pedestal);
    const vase = createSpotVase();
    vase.group.position.y = pedestal.userData.top as number;
    S.scene.add(vase.group);
    S.camera.fov = 38;
    S.camera.position.set(2.4, 2.3, 5.0);
    S.target.set(0, 1.55, 0);
    return {
      update(t, on) {
        vase.update(t, on);
      },
      hud(_t, on) {
        return {
          tag: on ? "核の形が散らばる斑点模様" : "均一な釉薬の面",
          lines: [
            `核の密度 ${SPOT_DENSITY} × 15 格子 · 欠け率 ${fmt.pct(0.32)}`,
            "核の形 葉っぱ状の楕円 · 向きはランダム",
          ],
        };
      },
      select: [vase.group],
    };
  },
};
export default demo;
