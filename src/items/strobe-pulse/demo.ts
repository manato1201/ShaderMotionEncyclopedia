/* ストロボの断続光。台座の周りを回る球が、閃光の瞬間の位置だけ並んで見える。
   off は連続光で滑らかに回る。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { strobeLevel, type Strobe } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 4;
const P: Strobe = { hz: 3.25, duty: 0.14 };

const demo: Demo = {
  id: "strobe-pulse",
  still: 0.95,
  setup(S) {
    const studio = S.studio({ keyAzimuth: 20, keyElevation: 58, shadowExtent: 7, focus: new THREE.Vector3(0, 0, 0) });
    const ped = S.props.pedestal(0.85, 0.7, "coral");
    S.scene.add(ped);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.3, 40, 24), S.mat.ceramic("bone"));
    orb.castShadow = orb.receiveShadow = true;
    S.scene.add(orb);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.5, 10), S.mat.metal("stone"));
    arm.castShadow = true;
    S.scene.add(arm);
    const flash = new THREE.PointLight("#ffffff", 0, 0, 1.2);
    flash.position.set(1.5, 4.2, 2.5);
    flash.castShadow = true;
    flash.shadow.mapSize.set(1024, 1024);
    S.scene.add(flash);
    const keyColor = studio.key.color.clone(), poolColor = studio.pool.color.clone();
    const hemi0 = studio.hemi.intensity, rim0 = studio.rim.intensity, env0 = S.scene.environmentIntensity;
    const dimStudio = (on: boolean, k = 0.12, h = 0.5) => {
      studio.key.color.copy(keyColor).multiplyScalar(on ? k : 1);
      studio.pool.color.copy(poolColor).multiplyScalar(on ? 0 : 1);
      studio.hemi.intensity = hemi0 * (on ? h : 1);
      studio.rim.intensity = rim0 * (on ? 0.25 : 1);
      S.scene.environmentIntensity = env0 * (on ? 0.35 : 1);
    };
    S.camera.fov = 38;
    S.camera.position.set(2.8, 2.6, 6.2);
    S.target.set(0, 1.0, 0);
    return {
      update(t, on) {
        dimStudio(on, 0.2, 0.75);
        const level = strobeLevel(P, t, on ? 1 : 0);
        flash.intensity = 26 * level;
        const a = (2 * Math.PI * t) / LOOP;
        orb.position.set(1.5 * Math.cos(a), 1.35 + 0.25 * Math.sin(2 * a), 1.5 * Math.sin(a));
        arm.position.set(orb.position.x / 2, 1.05, orb.position.z / 2);
        arm.rotation.z = Math.PI / 2;
        arm.rotation.y = -a;
      },
      hud(t, on) {
        return {
          tag: on ? "閃光の瞬間だけ見える" : "連続光で滑らかに動く",
          lines: [
            on ? `閃光 ${fmt.pct(strobeLevel(P, t, 1))} · 13 回 / ${LOOP}s` : "連続光 100%",
            `点灯の割合 ${fmt.pct(P.duty)} · 球は ${LOOP}s で 1 周`,
          ],
        };
      },
      select: [orb],
      backstage: { position: new THREE.Vector3(-6, 5, 5.5), target: new THREE.Vector3(0, 1, 0) },
    };
  },
};
export default demo;
