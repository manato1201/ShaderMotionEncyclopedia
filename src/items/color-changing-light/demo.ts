/* 色が巡る照明。白い小道具の並ぶ舞台を、色相の回る点光源が次々に染める。
   off は白い光で固定する。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createColorLight, hueDeg, type ColorCycle } from "./three";
import type { Demo } from "../../demos/types";

const P: ColorCycle = { loop: 8, saturation: 0.85, lightness: 0.6 };

const demo: Demo = {
  id: "color-changing-light",
  still: 1.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -30, keyElevation: 50, shadowExtent: 7, focus: new THREE.Vector3(0, 0, 0) });
    const fig = S.props.figure("bone");
    fig.position.set(0, 0, -0.4);
    S.scene.add(fig);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.42, 40, 24), S.mat.ceramic("bone"));
    ball.position.set(-1.7, 0.42, 0.5);
    const box = S.props.block(0.8, 0.8, 0.8, S.mat.ceramic("bone"));
    box.position.set(1.7, 0, 0.4);
    const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.3, 0.1, 128, 16), S.mat.ceramic("bone"));
    knot.position.set(-1.6, 0.45, -1.3);
    const col = S.props.column(2.2, 0.16);
    col.position.set(1.8, 0, -1.4);
    for (const o of [ball, box, knot]) o.traverse((c) => { c.castShadow = c.receiveShadow = true; });
    S.scene.add(ball, box, knot, col);
    const rig = createColorLight(P, 30);
    rig.light.position.set(0, 3.2, 1.8);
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
    S.camera.fov = 38;
    S.camera.position.set(0.8, 2.4, 7.2);
    S.target.set(0, 1.0, -0.3);
    return {
      update(t, on) {
        dimStudio(on, 0.2, 0.75);
        rig.update(t, on ? 1 : 0);
      },
      hud(t, on) {
        return {
          tag: on ? "色相が一周する" : "白い光で固定",
          lines: [
            on ? `色相 ${fmt.deg(hueDeg(P, t))} / 360° · ${P.loop}s で一周` : "色相 固定 · 白",
            `彩度 ${fmt.pct(P.saturation)} · 明度 ${fmt.pct(P.lightness)}`,
          ],
        };
      },
      select: [fig],
      backstage: { position: new THREE.Vector3(-6.5, 5, 6), target: new THREE.Vector3(0, 1, -0.3) },
    };
  },
};
export default demo;
