/* 傾けた画面(ダッチアングル)。カメラ位置 (0, 1.8, 7)・見る点 (0, 1.2, 0) は固定。
   on では up ベクトルを回してロール ±18°(sin、周期 6s)、off では水平(ロール 0°)。
   門形枠の横棒・柱・奥の梁で、水平と垂直のずれが読める舞台にする。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { applyDutchAngle, DUTCH_ANGLE, rollDegAt } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "dutch-angle",
  still: 1.5,
  setup(S) {
    S.studio({
      keyAzimuth: -50,
      keyElevation: 42,
      fogNear: 12,
      fogFar: 34,
      shadowExtent: 9,
      focus: new THREE.Vector3(0, 1, -1),
    });

    // 主役のマネキンと立ち位置の印
    const fig = S.props.figure("bone");
    fig.position.set(0, 0, 0.2);
    const mark = S.props.mark(0.55, "amber");
    mark.position.set(0, 0.003, 0.2);
    S.scene.add(fig, mark);

    // 門形枠: 横棒の水平と柱の垂直が傾きの物差しになる
    const frame = S.props.gantry(4.6, 3.0, "amber");
    frame.position.set(0, 0, -1.4);
    S.scene.add(frame);

    // 左右の柱の列と、奥を横切る梁・光の帯(長い水平線)
    for (const z of [-3.2, -5.6]) {
      for (const x of [-3.0, 3.0]) {
        const c = S.props.column(3.4);
        c.position.set(x, 0, z);
        S.scene.add(c);
      }
    }
    const lintel = S.props.block(6.6, 0.22, 0.35, S.mat.matte("graphite"));
    lintel.position.set(0, 3.15, -5.6);
    const horizon = S.props.block(6.6, 0.05, 0.05, S.mat.glow("amber", 2.2));
    horizon.position.set(0, 2.95, -5.35);
    S.scene.add(lintel, horizon);

    S.target.copy(DUTCH_ANGLE.target);
    applyDutchAngle(S.camera, DUTCH_ANGLE, 0, true);

    return {
      update(t, on) {
        applyDutchAngle(S.camera, DUTCH_ANGLE, t, on);
        S.target.copy(DUTCH_ANGLE.target);
      },
      hud(t, on) {
        const roll = rollDegAt(t, on, DUTCH_ANGLE);
        const signed = `${roll >= 0 ? "+" : ""}${fmt.deg(roll, 1)}`;
        return {
          tag: on ? "カメラを傾ける(ロール ±18°)" : "水平(ロール 0°)",
          lines: [
            `ROLL ${signed} · MAX ${fmt.deg(DUTCH_ANGLE.maxRollDeg)}`,
            `周期 ${fmt.sec(DUTCH_ANGLE.loop)} · FOV ${fmt.deg(DUTCH_ANGLE.fovDeg)}`,
          ],
        };
      },
      select: [fig],
      backstage: {
        position: new THREE.Vector3(-7, 5, 8),
        target: new THREE.Vector3(0, 1.2, -1),
      },
    };
  },
};
export default demo;
