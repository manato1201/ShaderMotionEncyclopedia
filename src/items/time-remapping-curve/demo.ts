/* タイムリマップ(スローと早送り)。跳ねるボールの映像が、着地の直前で
   ほぼ止まるスローになり、早送りと巻き戻しを経て最後に追いつく。
   off は通常再生。残像の間隔でも速度が読める。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createRemapBall, sourceTime, playSpeed, LOOP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "time-remapping-curve",
  still: 2.5,   // 早送り区間。残像が疎な区間と、スローの密な残像が同時に見える
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.0, 0), floor: "plain", shadowExtent: 8 });
    const scene = createRemapBall();
    S.scene.add(scene.group);
    S.camera.fov = 38;
    S.camera.position.set(0.5, 1.95, 5.3);
    S.target.set(-0.25, 0.95, 0);
    return {
      update(t, on) {
        scene.update(t, on);
      },
      hud(t, on) {
        const lt = ((t % LOOP) + LOOP) % LOOP;
        return {
          tag: on ? "写像で進み方が形作られる" : "時刻がそのまま流れる",
          lines: [
            `再生時刻 ${fmt.sec(lt)} → 素材時刻 ${fmt.sec(sourceTime(t, on))}`,
            `再生速度 ${fmt.num(playSpeed(t, on))} 倍`,
          ],
        };
      },
      select: [scene.group],
    };
  },
};
export default demo;
