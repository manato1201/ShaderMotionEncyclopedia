/* 溶け合うメタボール(滑らかな和 smin)。液体金属の玉が近づくと、
   on は触れる前から橋が架かって溶け合う。
   off は通常の和で、触れた所に鋭い稜が残る。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createMetaballs, blobState } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "smooth-min-union",
  still: 2.2,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.35, 0), floor: "plain" });
    const pedestal = S.props.pedestal(1.7, 0.4, "teal");
    pedestal.position.z = -0.4;
    S.scene.add(pedestal);
    const blobs = createMetaballs();
    S.scene.add(blobs.group);
    S.camera.fov = 38;
    S.camera.position.set(1.6, 2.1, 5.6);
    S.target.set(0, 1.4, 0);
    return {
      update(t, on) {
        blobs.update(t, on);
      },
      hud(t, on) {
        const s = blobState(t, on);
        return {
          tag: on ? "橋が架かって溶け合う" : "触れた所に鋭い稜が残る",
          lines: [
            `中心間距離 ${fmt.num(s.dist)} m · smin の k ${fmt.num(s.k)}`,
            s.bridged ? "橋が架かっている" : "まだ離れている",
          ],
        };
      },
      select: [blobs.group],
    };
  },
};
export default demo;
