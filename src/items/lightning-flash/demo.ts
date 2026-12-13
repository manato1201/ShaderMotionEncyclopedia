/* 稲光の閃光。暗い柱の列が閃光の瞬間だけ青白く浮かび、雨が降り続ける。
   off は月明かりで一定に照らす。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createRain, flashLevel } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 6;

const demo: Demo = {
  id: "lightning-flash",
  still: 3.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -55, keyElevation: 62, shadowExtent: 8, focus: new THREE.Vector3(0, 0, 0) });
    for (const x of [-2.6, -1.3, 0, 1.3, 2.6]) {
      const c = S.props.column(3.0, 0.19);
      c.position.set(x, 0, -0.8);
      S.scene.add(c);
    }
    const fig = S.props.figure("bone");
    fig.position.set(0.7, 0, 0.9);
    S.scene.add(fig);
    const rain = createRain(240, 7, new THREE.PointsMaterial({ color: "#9fb6cc", size: 0.035, transparent: true, opacity: 0.55 }));
    S.scene.add(rain.points);
    const bolt = new THREE.DirectionalLight("#cfe0ff", 0);
    bolt.position.set(-6, 8, -4);
    bolt.castShadow = true;
    bolt.shadow.mapSize.set(1024, 1024);
    bolt.shadow.camera.left = bolt.shadow.camera.bottom = -7;
    bolt.shadow.camera.right = bolt.shadow.camera.top = 7;
    S.scene.add(bolt, bolt.target);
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
    S.camera.position.set(2.6, 2.2, 7.4);
    S.target.set(0, 1.3, -0.4);
    return {
      update(t, on) {
        dimStudio(on, 0.2, on ? 0.75 : 0.9);
        bolt.intensity = on ? 5.5 * flashLevel(LOOP, t) : 0;
        rain.update(t);
      },
      hud(t, on) {
        return {
          tag: on ? "稲光が閃く" : "月明かりで一定",
          lines: [
            `閃光 ${fmt.pct(on ? flashLevel(LOOP, t) / 1.16 : 0)} · 3 回 / ${LOOP}s`,
            `減衰 exp(-8·Δt) · 副閃光 +0.09s`,
          ],
        };
      },
      select: [fig],
      backstage: { position: new THREE.Vector3(-7, 5, 6), target: new THREE.Vector3(0, 1.3, -0.5) },
    };
  },
};
export default demo;
