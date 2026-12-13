/* ゴボの模様光。天井のスポットの前に置いた型板が回り、床の模様が回転する。
   off は型板を退避させて素の光にする。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createGoboPlate, goboAngle, type Gobo } from "./three";
import type { Demo } from "../../demos/types";

const P: Gobo = { loop: 8, holes: 12, radius: 0.85 };

const demo: Demo = {
  id: "gobo-pattern-light",
  still: 1.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -30, keyElevation: 50, shadowExtent: 7, focus: new THREE.Vector3(0, 0, 0) });
    const ped = S.props.pedestal(0.7, 0.65, "violet");
    ped.position.z = -0.4;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.36, 40, 24), S.mat.ceramic("bone"));
    ball.position.set(0, 1.03, -0.4);
    ball.castShadow = ball.receiveShadow = true;
    const fig = S.props.figure("bone");
    fig.position.set(1.9, 0, 0.5);
    S.scene.add(ped, ball, fig);
    const spot = new THREE.SpotLight("#ffe9d2", 55, 0, THREE.MathUtils.degToRad(26), 0.35, 0);
    spot.position.set(0, 5.2, 0.6);
    spot.target.position.set(0, 0, -0.4);
    spot.castShadow = true;
    spot.shadow.mapSize.set(2048, 2048);
    spot.shadow.bias = -0.0004;
    S.scene.add(spot, spot.target);
    const plate = createGoboPlate(P, S.mat.metal("graphite"));
    plate.position.set(0, 3.4, 0.28);
    S.scene.add(plate);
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
    S.camera.position.set(3.2, 3.4, 6.4);
    S.target.set(0, 0.7, -0.3);
    return {
      update(t, on) {
        dimStudio(on, 0.2, 0.75);
        plate.rotation.y = goboAngle(P, t);
        plate.position.x = on ? 0 : 3.2; // off は光の外へ退避
      },
      hud(t, on) {
        return {
          tag: on ? "模様が回る" : "型板なしの素の光",
          lines: [
            on ? `型板 ${fmt.deg(THREE.MathUtils.radToDeg(goboAngle(P, t)) % 180)} / 180° · ${P.loop}s` : "型板 退避中",
            `スポーク ${P.holes / 2} 本 · 隙間 ${P.holes / 2} 区画 · スポット半角 26°`,
          ],
        };
      },
      select: [ball],
      backstage: { position: new THREE.Vector3(-6.5, 5.5, 5.5), target: new THREE.Vector3(0, 1, -0.3) },
    };
  },
};
export default demo;
