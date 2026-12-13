/* 光の柱と塵。高い窓口から斜めに光の柱が降り、中の塵が漂う。
   off は柱と塵を消して、床の光だまりだけにする。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createDust, createLightShaft, shaftDirection, type LightShaft } from "./three";
import type { Demo } from "../../demos/types";

const P: LightShaft = { loop: 8, sway: 0.35, angleDeg: 16, length: 5.6 };

const demo: Demo = {
  id: "volumetric-light-shaft",
  still: 1.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -30, keyElevation: 50, shadowExtent: 8, focus: new THREE.Vector3(0, 0, 0) });
    const wall = S.props.block(0.25, 4.6, 5.6, S.mat.matte("graphite"));
    wall.position.set(-3.3, 0, -0.6);
    S.scene.add(wall);
    const windowGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.8), S.mat.glow("amber", 2.2));
    windowGlow.rotation.y = Math.PI / 2;
    windowGlow.position.set(-3.16, 4.05, -0.9);
    S.scene.add(windowGlow);
    const fig = S.props.figure("bone");
    fig.position.set(0.7, 0, 0.3);
    const ped = S.props.pedestal(0.55, 0.6, "amber");
    ped.position.set(-0.9, 0, -0.9);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.3, 40, 24), S.mat.ceramic("bone"));
    ball.position.set(-0.9, 0.92, -0.9);
    ball.castShadow = ball.receiveShadow = true;
    S.scene.add(fig, ped, ball);
    const rig = createLightShaft(P);
    rig.group.position.set(-2.9, 4.1, -0.9);
    S.scene.add(rig.group);
    const dust = createDust(180, 11, P.length, P.loop, new THREE.PointsMaterial({ color: "#ffe2b0", size: 0.03, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false }));
    dust.points.position.copy(rig.group.position);
    S.scene.add(dust.points);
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
    S.camera.position.set(4.2, 2.6, 6.6);
    S.target.set(-0.4, 1.4, -0.4);
    return {
      update(t, on) {
        dimStudio(on, 0.2, 0.75);
        const dir = rig.update(t, on ? 1 : 0);
        rig.cone.visible = on;
        dust.points.visible = on;
        dust.update(t, dir);
      },
      hud(t, on) {
        const dir = shaftDirection(P, t, on ? 1 : 0);
        const tilt = THREE.MathUtils.radToDeg(Math.atan2(dir.x, -dir.y));
        return {
          tag: on ? "光の柱と塵が見える" : "床の光だまりだけ",
          lines: [
            `柱の傾き ${fmt.deg(tilt)} · ±19°`,
            `往復 ${P.loop}s · 塵 180 個`,
          ],
        };
      },
      select: [fig],
      backstage: { position: new THREE.Vector3(6.5, 5.5, -5), target: new THREE.Vector3(-0.4, 1.4, -0.4) },
    };
  },
};
export default demo;
