/* 重なりで奥行きを伝える。奥行きの違う 5 つの箱を視線方向に寄せ、手前が奥を隠す。
   比較の off は「並べただけ」(横に離して重なりなし)。カメラは横にわずかに揺れる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import {
  OCCLUSION,
  applyOcclusion,
  applySwayCamera,
  occlusionLayout,
  swayX,
} from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "occlusion-overlap",
  still: 1.5,
  setup(S) {
    S.studio({
      keyAzimuth: -40,
      keyElevation: 46,
      fogNear: 12,
      fogFar: 30,
      shadowExtent: 6,
      focus: new THREE.Vector3(0, 0.8, 0),
    });

    // 手前から奥へ 5 つの箱。隣同士で明暗を変え、重なりの境目が読めるようにする
    const colors = ["amber", "graphite", "bone", "graphite", "bone"];
    const boxes = occlusionLayout(true).map((box, i) => {
      const mesh = S.props.block(
        OCCLUSION.width,
        box.height,
        OCCLUSION.width,
        S.mat.ceramic(colors[i] ?? "bone"),
      );
      S.scene.add(mesh);
      return mesh;
    });

    const target = new THREE.Vector3(0, 1.05, -0.2);
    S.target.copy(target);
    applyOcclusion(boxes, true);
    applySwayCamera(S.camera, 0, target);

    return {
      update(t, on) {
        applyOcclusion(boxes, on);
        applySwayCamera(S.camera, t, target);
        S.target.copy(target);
      },
      hud(t, on) {
        return {
          tag: on ? "手前の物が奥の物を隠す" : "並べただけ(重なりなし)",
          lines: [
            `横${on ? "ずれ" : "間隔"} ${fmt.num(on ? OCCLUSION.overlapStep : OCCLUSION.spreadStep)} · 奥行き間隔 ${fmt.num(OCCLUSION.depthStep)}`,
            `カメラ横位置 ${fmt.num(swayX(t))} · 揺れ ±${fmt.num(OCCLUSION.swayAmplitude)}`,
          ],
        };
      },
      select: boxes.slice(0, 1),
      backstage: {
        position: new THREE.Vector3(-6, 4.5, 7),
        target: new THREE.Vector3(0, 1, 0),
      },
    };
  },
};
export default demo;
