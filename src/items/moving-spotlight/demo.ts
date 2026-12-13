/* 移動するスポットライト。暗い舞台で、天井のレールの上を器具が往復し、斜め前方の光の円が台座を順に照らす。
   off は器具を中央に固定する(スポットは点けたまま)。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createMovingSpot, spotX, type MovingSpot } from "./three";
import type { Demo } from "../../demos/types";

const P: MovingSpot = { loop: 8, amp: 2.2, height: 4.6, z: 1.6, angleDeg: 14 };
const XS = [-2.2, -1.1, 0, 1.1, 2.2];

const demo: Demo = {
  id: "moving-spotlight",
  still: 1.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -30, keyElevation: 50, shadowExtent: 7, focus: new THREE.Vector3(0, 0, 0) });
    const rail = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.07, 0.12), S.mat.metal("graphite"));
    rail.position.set(0, P.height + 0.5, P.z);
    rail.castShadow = true;
    const railGlow = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.03, 0.03), S.mat.glow("amber", 2.4));
    railGlow.position.set(0, P.height + 0.44, P.z + 0.08);
    S.scene.add(rail, railGlow);
    const objs: THREE.Object3D[] = [];
    XS.forEach((x, i) => {
      const ped = S.props.pedestal(0.42, 0.55, "amber");
      ped.position.x = x;
      const mark = S.props.mark(0.62, "amber");
      mark.position.x = x;
      S.scene.add(ped, mark);
      let o: THREE.Object3D;
      if (i % 2 === 0) o = new THREE.Mesh(new THREE.SphereGeometry(0.26, 40, 24), S.mat.ceramic("bone")).translateY(0.26);
      else o = S.props.block(0.44, 0.52, 0.44, S.mat.ceramic("bone"));
      o.position.x = x;
      o.position.y += 0.57;
      o.traverse((c) => { c.castShadow = c.receiveShadow = true; });
      S.scene.add(o);
      objs.push(o);
    });
    const rig = createMovingSpot(P, S.mat.metal("graphite"), S.mat.glow("amber", 3));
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
    S.camera.fov = 38;
    S.camera.position.set(0.4, 2.7, 7.8);
    S.target.set(0, 1.1, 0);
    return {
      update(t, on) {
        dimStudio(on, 0.6, 1.4);
        rig.update(t, on ? 1 : 0);
      },
      hud(t, on) {
        return {
          tag: on ? "器具ごと横へ運ぶ" : "器具は中央に固定",
          lines: [
            `器具 X ${fmt.num(spotX(P, t, on ? 1 : 0))} · 移動 ±${P.amp}`,
            `往復 ${P.loop}s · スポット半角 ${P.angleDeg}°`,
          ],
        };
      },
      select: [objs[2]!],
      backstage: { position: new THREE.Vector3(-6.5, 5.5, 6.5), target: new THREE.Vector3(0, 1.2, 0) },
    };
  },
};
export default demo;
