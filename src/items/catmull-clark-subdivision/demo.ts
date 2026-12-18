/* 細分割曲面(Catmull-Clark)。台座の上の粗い制御ケージを実際に割り続け、
   1 秒ごとに段階が進んで角が丸まり、滑らかな曲面へ近づく。
   off は制御ケージのまま止まる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createSubdividedStone, subdivState, MAX_LEVEL } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "catmull-clark-subdivision",
  still: 3.4,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.2, 0), floor: "plain" });
    const pedestal = S.props.pedestal(1.25, 0.5, "violet");
    S.scene.add(pedestal);
    const stone = createSubdividedStone();
    stone.group.position.y = (pedestal.userData.top as number) + 0.66;
    S.scene.add(stone.group);
    S.camera.fov = 36;
    S.camera.position.set(3.1, 2.4, 4.6);
    S.target.set(0, 1.25, 0);
    return {
      update(t, on) {
        stone.update(t, on);
      },
      hud(t, on) {
        const s = subdivState(t, on);
        return {
          tag: on ? "割るほど滑らかな曲面へ" : "粗い制御ケージのまま",
          lines: [
            `細分割レベル ${s.level} / ${MAX_LEVEL}`,
            `面 ${fmt.num(s.faces, 0)} · 頂点 ${fmt.num(s.verts, 0)}`,
          ],
        };
      },
      select: [stone.group],
    };
  },
};
export default demo;
