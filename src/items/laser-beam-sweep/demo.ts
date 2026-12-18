/* レーザーの走査。右手の発射口から細い線が伸び、壁の箱の列をなぞる。
   off は中央に固定する。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createLaser, type Laser } from "./three";
import { painting } from "../../kit/dressing";
import type { Demo } from "../../demos/types";

const P: Laser = { loop: 6, amp: 2.4, baseY: 1.1, bobY: 0.45 };
const FROM = new THREE.Vector3(3.1, 1.7, 2.6);

const demo: Demo = {
  id: "laser-beam-sweep",
  still: 0.75,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -30, keyElevation: 50, shadowExtent: 7, focus: new THREE.Vector3(0, 0, 0) });
    const wall = S.props.block(6.4, 3.0, 0.25, S.mat.matte("graphite"));
    wall.position.set(0, 0, -1.7);
    S.scene.add(wall);
    // 美術館の壁に並ぶ額(前面は z = -1.0 付近にそろえる)
    [-2.4, -1.2, 0, 1.2, 2.4].forEach((x, i) => {
      const art = painting(0.98, i % 2 ? 1.5 : 1.22, i + 1);
      art.position.set(x, 1.22, -1.05);
      S.scene.add(art);
      const plate = S.props.block(0.3, 0.08, 0.03, S.mat.metal("graphite"));
      plate.position.set(x, 0.24, -1.55);
      S.scene.add(plate);
    });
    const emitter = S.props.block(0.34, 0.34, 0.5, S.mat.metal("graphite"));
    emitter.position.set(FROM.x, FROM.y - 0.17, FROM.z);
    emitter.rotation.y = 0.7;
    const post = S.props.block(0.12, 1.55, 0.12, S.mat.metal("graphite"));
    post.position.set(FROM.x, 0, FROM.z);
    S.scene.add(emitter, post);
    const beamMat = new THREE.MeshBasicMaterial({ color: "#ff3826", transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
    const laser = createLaser(P, FROM, -0.95, beamMat, S.mat.glow("#ff5040", 4));
    S.scene.add(laser.group);
    const dotLight = new THREE.PointLight("#ff5040", 3, 0, 1.8);
    S.scene.add(dotLight);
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
    S.camera.position.set(-3.4, 2.4, 6.6);
    S.target.set(0.2, 1.1, -0.6);
    return {
      update(t, on) {
        dimStudio(on, 0.2, 0.75);
        const hit = laser.update(t, on ? 1 : 0);
        dotLight.position.copy(hit).z += 0.3;
      },
      hud(t, on) {
        const hit = laser.update(t, on ? 1 : 0);
        return {
          tag: on ? "左右へ走査する" : "中央に固定",
          lines: [
            `着弾点 X ${fmt.num(hit.x)} · Y ${fmt.num(hit.y)}`,
            `走査 ±${P.amp} · 往復 ${P.loop}s`,
          ],
        };
      },
      select: [emitter],
      backstage: { position: new THREE.Vector3(6.5, 5, 5.5), target: new THREE.Vector3(0, 1.1, -0.5) },
    };
  },
};
export default demo;
