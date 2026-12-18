/* 制約で組み上がるタイル生成(波動関数崩壊 WFC)。島の街が中心から
   タイルごとに確定し、道路が十字から全部つながる。
   off は同じタイルの無作為配置で、道路が途切れ家が水に浮く。 */
import * as THREE from "three";
import { createTileTown, connectedRoads, GRID } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "wave-function-collapse",
  still: 3.2,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 0.4, 0), floor: "plain", shadowExtent: 7 });
    const town = createTileTown();
    town.group.position.y = 0.02;
    S.scene.add(town.group);
    S.camera.fov = 40;
    S.camera.position.set(3.4, 4.6, 5.2);
    S.target.set(0, 0.25, 0);
    return {
      update(t, on) {
        town.update(t, on);
      },
      hud(_t, on) {
        const r = connectedRoads(on);
        return {
          tag: on ? "制約を満たして組み上がる" : "無作為配置・道路が途切れる",
          lines: [
            `${GRID} × ${GRID} タイル · 道路 ${r.total} 枚`,
            `十字からつながる道路 ${r.connected} / ${r.total} 枚`,
          ],
        };
      },
      select: [town.group],
    };
  },
};
export default demo;
