/* ネオン管のちらつき。壁の看板(輪と横棒の管)が短く消えては戻り、床の反射も一緒に落ちる。
   off は安定して点灯する。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { neonLevel } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 6;

const demo: Demo = {
  id: "neon-sign-flicker",
  still: 5.45,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -30, keyElevation: 50, shadowExtent: 7, focus: new THREE.Vector3(0, 0, 0) });
    const wall = S.props.block(5.2, 3.4, 0.25, S.mat.matte("graphite"));
    wall.position.set(0, 0, -1.6);
    S.scene.add(wall);
    const tubeMat = S.mat.glow("teal", 3.2);
    const sign = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.045, 16, 72), tubeMat);
    ring.position.y = 2.05;
    const bar = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 1.7, 8, 16), tubeMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.y = 0.95;
    const post = S.props.block(0.18, 3.0, 0.18, S.mat.metal("graphite"));
    post.position.set(-1.9, 0, -1.2);
    sign.add(ring, bar);
    sign.position.z = -1.25;
    S.scene.add(sign, post);
    const lamp = new THREE.PointLight("#3fd8c7", 14, 0, 1.6);
    lamp.position.set(0, 1.7, -0.7);
    S.scene.add(lamp);
    const fig = S.props.figure("bone");
    fig.position.set(1.7, 0, 0.4);
    S.scene.add(fig);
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
    S.camera.position.set(0.6, 2.0, 6.4);
    S.target.set(0, 1.4, -0.6);
    return {
      update(t, on) {
        dimStudio(on, 0.2, 0.75);
        const level = neonLevel(LOOP, t, on ? 1 : 0);
        tubeMat.emissiveIntensity = 3.2 * level;
        lamp.intensity = 14 * level;
      },
      hud(t, on) {
        return {
          tag: on ? "ちらついて点滅" : "安定して点灯",
          lines: [
            `明るさ ${fmt.pct(neonLevel(LOOP, t, on ? 1 : 0))} · 消灯 4 回 / ${LOOP}s`,
            `震え ±6% · 13Hz`,
          ],
        };
      },
      select: [sign],
      backstage: { position: new THREE.Vector3(-6, 4.5, 5.5), target: new THREE.Vector3(0, 1.4, -0.8) },
    };
  },
};
export default demo;
