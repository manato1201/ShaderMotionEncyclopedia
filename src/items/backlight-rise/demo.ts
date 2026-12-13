/* 逆光の上昇。後ろの光が上がるにつれて、手前に伸びる影が縮んでいく。
   off は中ほどの高さに固定する。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { backlightHeight, createBacklight, type Backlight } from "./three";
import type { Demo } from "../../demos/types";

const P: Backlight = { loop: 8, lowY: 0.4, highY: 2.6, back: 4.2 };

const demo: Demo = {
  id: "backlight-rise",
  still: 1.6,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -30, keyElevation: 50, shadowExtent: 8, focus: new THREE.Vector3(0, 0, 0) });
    const fig = S.props.figure("bone");
    fig.scale.setScalar(1.25);
    fig.position.set(0.5, 0, -0.6);
    S.scene.add(fig);
    for (const x of [-1.8, 2.2]) {
      const c = S.props.column(3.0, 0.18);
      c.position.set(x, 0, -1.2);
      S.scene.add(c);
    }
    const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(0.55, 40), S.mat.glow("amber", 3.2));
    sunDisc.position.set(0, P.lowY, -4.4);
    S.scene.add(sunDisc);
    const rig = createBacklight(P);
    S.scene.add(rig.light, rig.light.target);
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
    S.camera.position.set(2.2, 1.9, 7.0);
    S.target.set(0, 1.1, -0.8);
    return {
      update(t, on) {
        dimStudio(on, 0.2, 0.75);
        const h = rig.update(t, on ? 1 : 0);
        sunDisc.position.y = h;
      },
      hud(t, on) {
        return {
          tag: on ? "低い所から上がる" : "中ほどの高さに固定",
          lines: [
            `光の高さ ${fmt.num(backlightHeight(P, t, on ? 1 : 0))} · ${P.lowY}〜${P.highY}`,
            `上がって下がる ${P.loop}s · 後方 ${P.back}`,
          ],
        };
      },
      select: [fig],
      backstage: { position: new THREE.Vector3(-6.5, 5, 6), target: new THREE.Vector3(0, 1.1, -0.8) },
    };
  },
};
export default demo;
