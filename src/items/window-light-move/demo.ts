/* 窓明かりの移動。左の壁の窓から差す日差しが、桟の影を連れて床を滑る。
   off は太陽の向きを固定する。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createWindowSun, sunAzimuth, type WindowSun } from "./three";
import type { Demo } from "../../demos/types";

const P: WindowSun = { loop: 10, ampDeg: 38, elevationDeg: 42, distance: 7 };

const demo: Demo = {
  id: "window-light-move",
  still: 1.25,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -30, keyElevation: 50, shadowExtent: 8, focus: new THREE.Vector3(0, 0, 0) });
    // 窓のある壁(-X 側)。窓の開口 2.6 × 2.6 を残して板を組む
    const wallMat = S.mat.matte("graphite");
    const mk = (w: number, h: number, y: number, z: number) => {
      const b = S.props.block(0.22, h, w, wallMat);
      b.position.set(-3.1, y, z);
      S.scene.add(b);
      return b;
    };
    mk(2.4, 4.2, 0, -2.5);
    mk(2.4, 4.2, 0, 2.5);
    mk(2.6, 0.8, 0, 0);
    mk(2.6, 0.8, 3.4, 0);
    const frameMat = S.mat.metal("stone");
    for (const z of [-0.87, 0, 0.87]) {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.6, 0.09), frameMat);
      mullion.position.set(-3.1, 2.1, z);
      mullion.castShadow = true;
      S.scene.add(mullion);
    }
    const cross = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 2.6), frameMat);
    cross.position.set(-3.1, 2.1, 0);
    cross.castShadow = true;
    S.scene.add(cross);
    const fig = S.props.figure("bone");
    fig.position.set(0.4, 0, 0.2);
    const ped = S.props.pedestal(0.55, 0.6, "amber");
    ped.position.set(1.9, 0, -0.9);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.3, 40, 24), S.mat.ceramic("bone"));
    ball.position.set(1.9, 0.92, -0.9);
    ball.castShadow = ball.receiveShadow = true;
    S.scene.add(fig, ped, ball);
    const sun = createWindowSun(P, new THREE.Vector3(-3.1, 2.1, 0));
    S.scene.add(sun.light, sun.light.target);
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
    S.camera.position.set(4.6, 2.8, 6.4);
    S.target.set(-0.4, 1.1, 0);
    return {
      update(t, on) {
        dimStudio(on, 0.2, 0.75);
        sun.update(t, on ? 1 : 0);
      },
      hud(t, on) {
        return {
          tag: on ? "日差しが床を滑る" : "太陽の向きは固定",
          lines: [
            `太陽の方位 ${fmt.deg(THREE.MathUtils.radToDeg(sunAzimuth(P, t, on ? 1 : 0)))} · ±${P.ampDeg}°`,
            `仰角 ${P.elevationDeg}° · 往復 ${P.loop}s`,
          ],
        };
      },
      select: [fig],
      backstage: { position: new THREE.Vector3(6.5, 5.5, -5.5), target: new THREE.Vector3(-0.5, 1.2, 0) },
    };
  },
};
export default demo;
