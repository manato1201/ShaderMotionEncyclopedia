/* 目標を見続ける。台の上の円錐が、周りを回る玉を指し続ける。off は正面のまま。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { EYE, aimAt, targetAt } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "look-at-target",
  still: 1.5,
  setup(S) {
    S.studio({ keyAzimuth: -30, keyElevation: 52, focus: new THREE.Vector3(0, 0.9, 0) });
    const ped = S.props.pedestal(0.5, 0.62, "violet");
    S.scene.add(ped);
    const head = new THREE.Group();
    head.position.copy(EYE);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.24, 32, 22), S.mat.ceramic("bone"));
    skull.castShadow = true;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.42, 20), S.mat.glow("violet", 2.4));
    nose.rotation.x = Math.PI / 2;
    nose.position.z = 0.4;
    head.add(skull, nose);
    S.scene.add(head);
    const target = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 16), S.mat.glow("violet", 2.8));
    S.scene.add(target);
    // 目標の軌道の輪
    const orbit = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.012, 8, 96), S.mat.matte("graphite"));
    orbit.rotation.x = Math.PI / 2;
    orbit.position.set(0, 0.03, -0.4);
    S.scene.add(orbit);
    S.camera.fov = 38;
    S.camera.position.set(2.6, 2.4, 5.2);
    S.target.set(0, 1.0, -0.2);
    return {
      update(t, on) {
        target.position.copy(targetAt(t));
        if (on) head.lookAt(targetAt(t));
        else head.lookAt(EYE.clone().add(new THREE.Vector3(0, 0, 1)));
      },
      hud(t, on) {
        const aim = aimAt(t, on);
        return {
          tag: on ? "目標を見続ける" : "正面を向いたまま",
          lines: [
            `ヨー ${fmt.deg(aim.yaw, 0)} · ピッチ ${fmt.deg(aim.pitch, 0)}`,
            on ? "向きは目標への方向そのもの" : "目標は回り続けている",
          ],
        };
      },
      select: [head],
      backstage: { position: new THREE.Vector3(-5.0, 3.6, 4.2), target: new THREE.Vector3(0, 0.9, 0) },
    };
  },
};
export default demo;
