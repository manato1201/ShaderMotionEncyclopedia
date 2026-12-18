/* 折り紙の折り畳み(剛体折り)。展開図の紙が面を曲げずに折り線だけで回り、
   箱に組み上がっては平らに畳まれる。off は箱のまま止まる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createFoldingBox, foldAngleDeg } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "rigid-origami-folding",
  still: 1.0,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 0.9, 0), floor: "plain" });
    const pedestal = S.props.pedestal(1.5, 0.42, "coral");
    S.scene.add(pedestal);
    const box = createFoldingBox();
    box.group.position.y = (pedestal.userData.top as number) + 0.1;
    S.scene.add(box.group);
    S.camera.fov = 36;
    S.camera.position.set(3.0, 2.9, 4.2);
    S.target.set(0, 0.95, 0);
    return {
      update(t, on) {
        box.update(t, on);
      },
      hud(t, on) {
        const a = foldAngleDeg(t, on);
        return {
          tag: on ? "平らに畳んで組み直す" : "箱のまま止まる",
          lines: [
            `折り線の二面角 ${fmt.deg(a)} / 90°`,
            a < 8 ? "展開図(平ら)" : a > 82 ? "箱(組み上がり)" : "折り畳み中",
          ],
        };
      },
      select: [box.group],
    };
  },
};
export default demo;
