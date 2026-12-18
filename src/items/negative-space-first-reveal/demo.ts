/* 空白のシルエットで先に見せる出現。壁の人物形の穴から暖かい光が漏れ、
   輪郭だけが先に読めたあと、実体の人物がその形に重なって歩み出る。
   off は穴のない壁の前へ人物が直接ポップインする。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createSilhouetteStage, revealState } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "negative-space-first-reveal",
  still: 0.9,
  setup(S) {
    S.studio({
      keyIntensity: 1.1, rim: 0.5, env: 0.1, floor: "plain",
      focus: new THREE.Vector3(0, 1.3, -0.3),
    });
    const stage = createSilhouetteStage();
    S.scene.add(stage.group);
    S.camera.fov = 38;
    S.camera.position.set(2.0, 1.9, 5.2);
    S.target.set(0, 1.35, -0.3);
    return {
      update(t, on) {
        stage.update(t, on);
      },
      hud(t, on) {
        const s = revealState(t, on);
        return {
          tag: on ? "空白が先に形を示す" : "実体が直接現れる",
          lines: [
            `段階 ${s.label}`,
            `輪郭の光 ${fmt.pct(s.silhouette)} · 実体 ${fmt.pct(s.figure)}`,
          ],
        };
      },
      select: [stage.group],
    };
  },
};
export default demo;
