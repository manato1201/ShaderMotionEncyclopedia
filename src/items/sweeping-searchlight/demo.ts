/* サーチライトの首振り。奥の塔の上の探照灯が首を振り、光の柱が柱の列と床を掃く。
   off は正面に固定する。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createSearchlight, sweepAzimuth, type Searchlight } from "./three";
import type { Demo } from "../../demos/types";

const P: Searchlight = { loop: 10, ampDeg: 50, angleDeg: 7, reach: 5.2 };

const demo: Demo = {
  id: "sweeping-searchlight",
  still: 1.25,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -30, keyElevation: 50, shadowExtent: 8, focus: new THREE.Vector3(0, 0, 0) });
    for (const x of [-2.6, -1.3, 0, 1.3, 2.6]) {
      const c = S.props.column(2.4, 0.17);
      c.position.set(x, 0, 0.6);
      S.scene.add(c);
    }
    const tower = S.props.block(0.9, 2.9, 0.9, S.mat.matte("graphite"));
    tower.position.set(0, 0, -3.4);
    S.scene.add(tower);
    const rig = createSearchlight(P, S.mat.metal("graphite"), S.mat.glow("#cfe6ff", 3));
    rig.group.position.set(0, 3.15, -3.4);
    S.scene.add(rig.group, rig.spot, rig.spot.target);
    const keyColor = studio.key.color.clone(), poolColor = studio.pool.color.clone();
    const hemi0 = studio.hemi.intensity, rim0 = studio.rim.intensity, env0 = S.scene.environmentIntensity;
    const dimStudio = (on: boolean, k = 0.12, h = 0.5) => {
      studio.key.color.copy(keyColor).multiplyScalar(on ? k : 1);
      studio.pool.color.copy(poolColor).multiplyScalar(on ? 0 : 1);
      studio.hemi.intensity = hemi0 * (on ? h : 1);
      studio.rim.intensity = rim0 * (on ? 0.25 : 1);
      S.scene.environmentIntensity = env0 * (on ? 0.35 : 1);
    };
    S.camera.fov = 40;
    S.camera.position.set(3.4, 2.6, 7.6);
    S.target.set(0, 1.2, -0.4);
    return {
      update(t, on) {
        dimStudio(on);
        rig.update(t, on ? 1 : 0);
      },
      hud(t, on) {
        return {
          tag: on ? "左右へ首を振る" : "正面に固定",
          lines: [
            `首振り ${fmt.deg(THREE.MathUtils.radToDeg(sweepAzimuth(P, t, on ? 1 : 0)))} · ±${P.ampDeg}°`,
            `往復 ${P.loop}s · スポット半角 ${P.angleDeg}°`,
          ],
        };
      },
      select: [tower],
      backstage: { position: new THREE.Vector3(-7, 5.5, 6), target: new THREE.Vector3(0, 1.2, -0.5) },
    };
  },
};
export default demo;
