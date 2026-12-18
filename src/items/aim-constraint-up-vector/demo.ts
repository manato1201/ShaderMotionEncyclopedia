/* 目標を向き続けるエイム拘束。台座の砲塔が、周回するドローンへ
   ヨーとピッチだけで向き続け、背びれが常に真上を保つ(アップベクター固定)。
   比較の off は「砲塔が正面で固定され、目標を見失う」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { aimState, createAimTurret } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "aim-constraint-up-vector",
  still: 1.6,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0), floor: "plain" });
    const pedestal = S.props.pedestal(0.95, 0.42, "teal");
    S.scene.add(pedestal);
    const turret = createAimTurret();
    turret.group.position.y = pedestal.userData.top as number;
    S.scene.add(turret.group);
    for (const x of [-3.1, 3.1]) {
      const c = S.props.column(3.0, 0.2);
      c.position.set(x, 0, -2.6);
      S.scene.add(c);
    }
    S.camera.fov = 36;
    S.camera.position.set(3.4, 2.5, 5.6);
    S.target.set(0, 1.25, 0);
    return {
      update(t, on) {
        turret.update(t, on);
      },
      hud(t, on) {
        const s = aimState(t, on);
        return {
          tag: on ? "目標へ自動で向き続ける" : "正面で固定・目標を見失う",
          lines: [
            `ヨー ${fmt.deg(s.yawDeg)} · ピッチ ${fmt.deg(s.pitchDeg)} · ロール 0°`,
            `目標まで ${fmt.num(s.dist)} m · 向きの誤差 ${fmt.deg(s.errDeg)}`,
          ],
        };
      },
      select: [turret.group],
    };
  },
};
export default demo;
