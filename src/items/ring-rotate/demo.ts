/* 輪に並べて回す。12 枚の板を 30° 間隔で半径 2.0 の輪に置き、6 秒で 1 周させる。
   高さは 0.55 から 0.06 刻みで増やし、順序が輪の上を巡るのを読めるようにする。
   先頭だけ琥珀色。比較の off は一列(間隔 0.42)のまま各自がその場で回る。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { RING, applyRingRotate, spinAngle } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "ring-rotate",
  still: 1.0,
  setup(S) {
    S.studio({
      keyAzimuth: -40,
      keyElevation: 46,
      fogNear: 12,
      fogFar: 30,
      shadowExtent: 5,
      focus: new THREE.Vector3(0, 0, 0),
    });

    // 輪の案内(半径 2.0 の細い輪と中心の印)。一列のときは隠す
    const guide = new THREE.Group();
    const ringLine = new THREE.Mesh(
      new THREE.TorusGeometry(RING.radius, 0.012, 8, 128),
      S.mat.matte("stone"),
    );
    ringLine.rotation.x = Math.PI / 2;
    ringLine.position.y = 0.012;
    guide.add(ringLine, S.props.mark(0.3, "amber"));
    S.scene.add(guide);

    // 主役: 高さの段差で順序を示す 12 枚の板(先頭だけ琥珀色)
    const panels: THREE.Mesh[] = [];
    for (let i = 0; i < RING.count; i++) {
      const height = 0.55 + i * 0.06;
      const panel = S.props.block(
        0.34,
        height,
        0.14,
        i === 0 ? S.mat.ceramic("amber") : S.mat.ceramic("bone"),
      );
      panels.push(panel);
      S.scene.add(panel);
    }

    S.camera.position.set(1.4, 3.0, 5.8);
    S.camera.fov = 40;
    S.camera.updateProjectionMatrix();
    S.target.set(0, 0.55, 0);
    applyRingRotate(panels, 0, true);

    return {
      update(t, on) {
        applyRingRotate(panels, t, on);
        guide.visible = on;
      },
      hud(t, on) {
        const deg = THREE.MathUtils.radToDeg(spinAngle(t));
        return {
          tag: on ? "輪に並べて回す" : "一列(その場で回るだけ)",
          lines: on
            ? [
                `回転 ${fmt.deg(deg)} · 間隔 ${fmt.deg(360 / RING.count)}`,
                `半径 ${fmt.num(RING.radius)} · ${RING.count}個`,
              ]
            : [
                `回転 ${fmt.deg(deg)} · 間隔 ${fmt.num(RING.lineSpacing)}`,
                `横幅 ${fmt.num((RING.count - 1) * RING.lineSpacing)} · ${RING.count}個`,
              ],
        };
      },
      select: [panels[0]!],
      backstage: {
        position: new THREE.Vector3(-6.5, 6.0, 6.5),
        target: new THREE.Vector3(0, 0.4, 0),
      },
    };
  },
};
export default demo;
