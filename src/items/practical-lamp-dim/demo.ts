/* 卓上ランプの調光。机のランプを絞ると、暗くなるほど光の色が橙に寄る。
   off は全開で一定にする。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createDimLamp, dimLevel, type LampDim } from "./three";
import type { Demo } from "../../demos/types";

const P: LampDim = { loop: 8, minLevel: 0.18, fullColor: "#ffd9a8", dimColor: "#ff8a3c" };

const demo: Demo = {
  id: "practical-lamp-dim",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -30, keyElevation: 50, shadowExtent: 7, focus: new THREE.Vector3(0, 0, 0) });
    const desk = S.props.block(3.4, 0.14, 1.3, S.mat.matte("graphite"));
    desk.position.set(-0.4, 0.78, 0.2);
    S.scene.add(desk);
    for (const x of [-1.9, 1.1]) {
      const leg = S.props.block(0.12, 0.78, 1.1, S.mat.metal("graphite"));
      leg.position.set(x, 0, 0.2);
      S.scene.add(leg);
    }
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.62, 16), S.mat.metal("stone"));
    stem.position.set(-1.2, 1.23, 0.2);
    stem.castShadow = true;
    const shadeMat = S.mat.glow("amber", 1.6);
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.34, 0.42, 32, 1, true), shadeMat);
    shade.position.set(-1.2, 1.62, 0.2);
    shade.material.side = THREE.DoubleSide;
    const bulbMat = S.mat.glow("#ffd9a8", 3);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 24, 16), bulbMat);
    bulb.position.set(-1.2, 1.55, 0.2);
    S.scene.add(stem, shade, bulb);
    const fig = S.props.figure("bone");
    fig.position.set(1.5, 0, 0.5);
    const book = S.props.block(0.55, 0.09, 0.4, S.mat.ceramic("coral"));
    book.position.set(0.1, 0.92, 0.25);
    book.rotation.y = 0.4;
    S.scene.add(fig, book);
    const rig = createDimLamp(P, 16);
    rig.light.position.set(-1.2, 1.55, 0.2);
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
    S.camera.position.set(2.6, 2.1, 6.0);
    S.target.set(-0.3, 1.1, 0.1);
    return {
      update(t, on) {
        dimStudio(on, 0.2, 0.75);
        const level = rig.update(t, on ? 1 : 0);
        shadeMat.emissiveIntensity = 1.6 * level;
        bulbMat.emissiveIntensity = 3 * level;
      },
      hud(t, on) {
        return {
          tag: on ? "絞って色も暖かく" : "全開で一定",
          lines: [
            `明るさ ${fmt.pct(dimLevel(P, t, on ? 1 : 0))} · 最小 ${fmt.pct(P.minLevel)}`,
            `色 #ffd9a8 → #ff8a3c · ${P.loop}s`,
          ],
        };
      },
      select: [shade],
      backstage: { position: new THREE.Vector3(-6, 4.5, 5.5), target: new THREE.Vector3(-0.3, 1.1, 0.1) },
    };
  },
};
export default demo;
