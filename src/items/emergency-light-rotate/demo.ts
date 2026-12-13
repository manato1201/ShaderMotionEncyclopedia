/* 回転灯。柱の上の赤い回転灯の光束が、柱の列と床を巡る。
   off は正面に固定する。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { beaconAngle, createBeaconBeams, type Beacon } from "./three";
import type { Demo } from "../../demos/types";

const P: Beacon = { loop: 6, angleDeg: 18, subRatio: 0.35 };

const demo: Demo = {
  id: "emergency-light-rotate",
  still: 0.75,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -30, keyElevation: 50, shadowExtent: 8, focus: new THREE.Vector3(0, 0, 0) });
    for (const x of [-2.8, -1.4, 1.4, 2.8]) {
      const c = S.props.column(3.0, 0.18);
      c.position.set(x, 0, -1.8);
      S.scene.add(c);
    }
    const post = S.props.block(0.22, 2.1, 0.22, S.mat.metal("graphite"));
    post.position.set(0, 0, -1.4);
    const domeMat = S.mat.glow("#ff4030", 2.6);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.24, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
    dome.position.set(0, 2.12, -1.4);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.1, 24), S.mat.metal("graphite"));
    base.position.set(0, 2.1, -1.4);
    base.castShadow = true;
    S.scene.add(post, dome, base);
    const fig = S.props.figure("bone");
    fig.position.set(1.6, 0, 0.8);
    S.scene.add(fig);
    const rig = createBeaconBeams(P, 42);
    rig.group.position.set(0, 2.3, -1.4);
    S.scene.add(rig.group);
    const keyColor = studio.key.color.clone(), poolColor = studio.pool.color.clone();
    const hemi0 = studio.hemi.intensity, rim0 = studio.rim.intensity, env0 = S.scene.environmentIntensity;
    const dimStudio = (on: boolean, k = 0.12, h = 0.5) => {
      studio.key.color.copy(keyColor).multiplyScalar(on ? k : 1);
      studio.pool.color.copy(poolColor).multiplyScalar(on ? 0 : 1);
      studio.hemi.intensity = hemi0 * (on ? h : 1);
      studio.rim.intensity = rim0 * (on ? 0.25 : 1);
      S.scene.environmentIntensity = env0 * (on ? 0.35 : 1);
    };
    S.scene.add(new THREE.AmbientLight("#9fb4c4", 0.9)); // 消えた瞬間も背景がうっすら見えるようにする
    S.camera.fov = 40;
    S.camera.position.set(3.0, 2.6, 6.8);
    S.target.set(0, 1.3, -0.7);
    return {
      update(t, on) {
        dimStudio(on, 0.32, 0.9);
        rig.update(t, on ? 1 : 0);
      },
      hud(t, on) {
        return {
          tag: on ? "光の束が回る" : "点灯したまま固定",
          lines: [
            `回転 ${fmt.deg(THREE.MathUtils.radToDeg(beaconAngle(P, t, on ? 1 : 0)) % 360)} / 360° · ${P.loop}s`,
            `主光束 半角 ${P.angleDeg}° · 副 ${fmt.pct(P.subRatio)}`,
          ],
        };
      },
      select: [dome],
      backstage: { position: new THREE.Vector3(-6.5, 5.5, 5.5), target: new THREE.Vector3(0, 1.3, -0.7) },
    };
  },
};
export default demo;
