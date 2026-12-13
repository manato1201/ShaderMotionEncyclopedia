/* リムライトの周回。暗いマネキンの後ろを光が振れ、輪郭の線が左右へ移る。
   off は真後ろに固定する。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createRimLight, rimAzimuth, type RimOrbit } from "./three";
import type { Demo } from "../../demos/types";

const P: RimOrbit = { loop: 8, swing: 1.1, radius: 3.2, height: 1.9 };

const demo: Demo = {
  id: "rim-light-orbit",
  still: 1.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -30, keyElevation: 50, shadowExtent: 7, focus: new THREE.Vector3(0, 0, 0) });
    const fig = S.props.figure("bone");
    fig.scale.setScalar(1.35);
    fig.position.set(0, 0, -0.3);
    S.scene.add(fig);
    const ped = S.props.pedestal(0.95, 0.35, "violet");
    ped.position.z = -0.3;
    fig.position.y = 0.37;
    S.scene.add(ped);
    for (const x of [-2.3, 2.3]) {
      const c = S.props.column(2.6, 0.16);
      c.position.set(x, 0, -1.6);
      S.scene.add(c);
    }
    const rig = createRimLight(P, new THREE.Vector3(0, 0, -0.3), 22);
    S.scene.add(rig.light);
    const keyColor = studio.key.color.clone(), poolColor = studio.pool.color.clone();
    const hemi0 = studio.hemi.intensity, rim0 = studio.rim.intensity, env0 = S.scene.environmentIntensity;
    const dimStudio = (on: boolean, k = 0.12, h = 0.5) => {
      studio.key.color.copy(keyColor).multiplyScalar(on ? k : 1);
      studio.pool.color.copy(poolColor).multiplyScalar(on ? 0 : 1);
      studio.hemi.intensity = hemi0 * (on ? h : 1);
      studio.rim.intensity = rim0 * (on ? 0.25 : 1);
      S.scene.environmentIntensity = env0 * (on ? 0.35 : 1);
    };
    S.camera.fov = 36;
    S.camera.position.set(0.7, 1.9, 6.0);
    S.target.set(0, 1.35, -0.3);
    return {
      update(t, on) {
        dimStudio(on, 0.2, 0.75);
        rig.update(t, on ? 1 : 0);
      },
      hud(t, on) {
        const deg = THREE.MathUtils.radToDeg(rimAzimuth(P, t, on ? 1 : 0)) - 180;
        return {
          tag: on ? "後ろを左右へ振る" : "真後ろに固定",
          lines: [
            `真後ろから ${fmt.deg(deg)} · ±63°`,
            `往復 ${P.loop}s · 水平距離 ${P.radius}`,
          ],
        };
      },
      select: [fig],
      backstage: { position: new THREE.Vector3(-6, 4.5, 5.5), target: new THREE.Vector3(0, 1.3, -0.3) },
    };
  },
};
export default demo;
