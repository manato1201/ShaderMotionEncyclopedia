/* カメラのリコイル。射撃場の的を狙い、発砲ごとに視点と銃が跳ねる。比較の off は「反動なしで撃つ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { LOOP, pitchAt, shotsFired, sinceShot } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "camera-recoil",
  still: 0.62,
  setup(S) {
    S.studio({ floor: "plain", keyAzimuth: -25, keyElevation: 48, focus: new THREE.Vector3(0, 1.2, -3) });
    // 射撃場: 奥の壁と的 3 枚、レーンの線
    const wall = S.props.block(7.5, 3.2, 0.2, S.mat.matte("#4a4f57"));
    wall.position.set(0, 0, -4.6);
    S.scene.add(wall);
    const hitRingMat = S.mat.glow("amber", 2.6);
    for (const x of [-1.7, 0, 1.7]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.25, 12), S.mat.metal("graphite"));
      post.position.set(x, 0.62, -3.9);
      post.castShadow = true;
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.05, 40), S.mat.ceramic("bone"));
      disc.rotation.x = Math.PI / 2;
      disc.position.set(x, 1.45, -3.9);
      disc.castShadow = true;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.03, 10, 40), S.mat.glow("coral", 1.2));
      ring.position.set(x, 1.45, -3.86);
      const center = new THREE.Mesh(new THREE.CircleGeometry(0.13, 28), x === 0 ? hitRingMat : S.mat.glow("coral", 1.6));
      center.position.set(x, 1.45, -3.865);
      S.scene.add(post, disc, ring, center);
    }
    for (const x of [-0.85, 0.85]) {
      const lane = S.props.block(0.06, 0.02, 4.2, S.mat.glow("amber", 0.9));
      lane.position.set(x, 0, -1.9);
      S.scene.add(lane);
    }
    // 銃(視点の右下に置く)
    const gun = new THREE.Group();
    const receiver = S.props.block(0.09, 0.14, 0.62, S.mat.metal("graphite"));
    receiver.position.y = -0.07;
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.5, 14), S.mat.metal("stone"));
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.02, -0.5);
    const grip = S.props.block(0.08, 0.24, 0.1, S.mat.matte("ink"));
    grip.position.set(0, -0.24, 0.16);
    grip.rotation.x = 0.35;
    const sight = S.props.block(0.03, 0.07, 0.03, S.mat.glow("teal", 1.8));
    sight.position.set(0, 0.06, -0.28);
    const flash = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), S.mat.glow("#ffd9a0", 3.6));
    flash.position.set(0, 0.02, -0.8);
    flash.scale.set(1, 1, 1.9);
    gun.add(receiver, barrel, grip, sight, flash);
    S.scene.add(gun);
    S.camera.fov = 42;
    const basePos = new THREE.Vector3(0, 1.55, 1.6);
    S.target.set(0, 1.42, -3.9);
    return {
      update(t, on) {
        const pitch = pitchAt(t, on);
        S.camera.position.set(basePos.x, basePos.y + pitch * 0.016, basePos.z + pitch * 0.022);
        gun.position.set(0.3, 1.3 + pitch * 0.03, 0.85 + pitch * 0.045);
        gun.rotation.x = (-pitch * 2.1 * Math.PI) / 180;
        const dt = sinceShot(t);
        flash.visible = dt < 0.08;
        const hit = dt < 0.35;
        hitRingMat.emissiveIntensity = hit ? 4.2 : 2.6;
      },
      hud(t, on) {
        const pitch = pitchAt(t, on);
        return {
          tag: on ? "発砲ごとに視点が跳ねる" : "反動なしで撃つ",
          lines: [
            `跳ね上がり ${fmt.deg(pitch, 1)} · 発砲 ${shotsFired(t)} / 4 回`,
            `loop ${LOOP}s`,
          ],
        };
      },
      select: [gun],
    };
  },
};
export default demo;
