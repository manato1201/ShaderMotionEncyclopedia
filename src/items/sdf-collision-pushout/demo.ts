/* 形にめり込まない粒子の押し戻し(SDF 衝突)。粒子の流れがトーラスの
   彫像へぶつかり、on は距離場の勾配で表面へ押し戻されて滑って避ける。
   off は押し戻しがなく彫像を通り抜ける。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createParticleFlow, pushState, PARTICLES } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "sdf-collision-pushout",
  still: 2.4,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.5, 0), floor: "plain", shadowExtent: 8 });
    const flow = createParticleFlow();
    S.scene.add(flow.group);
    // InstancedMesh の行列バッファはビューアが拾わないので登録する
    flow.group.traverse((o) => { const m = o as THREE.InstancedMesh; if (m.isInstancedMesh) S.track(m); });
    S.camera.fov = 38;
    S.camera.position.set(2.8, 2.4, 5.8);
    S.target.set(0, 1.45, 0);
    return {
      update(t, on) {
        flow.update(t, on);
      },
      hud(t, on) {
        const s = pushState(t, on);
        return {
          tag: on ? "距離と勾配で表面へ押し戻す" : "押し戻しなし・通り抜ける",
          lines: [
            `粒子 ${PARTICLES} 個 · めり込んだまま ${s.inside} 個`,
            on ? `最大の押し戻し量 ${fmt.num(s.maxPush)} m` : "押し戻し量 0 m",
          ],
        };
      },
      select: [flow.group],
    };
  },
};
export default demo;
