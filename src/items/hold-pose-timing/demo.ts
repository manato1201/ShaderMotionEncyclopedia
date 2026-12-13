/* 姿勢で止める。台座の上の腕が 4 つの姿勢を巡り、姿勢ごとに 1 秒止まる。off は止まらず流れ続ける。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { POSES, angleAt, holdState } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "hold-pose-timing",
  still: 3.5, /* 55° の姿勢で止めている最中 */
  setup(S) {
    S.studio({ keyAzimuth: -28, keyElevation: 52, focus: new THREE.Vector3(0, 0.9, 0) });
    const ped = S.props.pedestal(0.55, 0.5, "amber");
    S.scene.add(ped);
    const top = ped.userData.top as number;
    // 姿勢の角度を示す目盛りの弧
    for (const deg of POSES) {
      const a = THREE.MathUtils.degToRad(deg);
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.04), S.mat.glow("amber", 1.5));
      tick.position.set(Math.sin(a) * 1.35, top + 0.05 + Math.cos(a) * 1.35, -0.25);
      tick.rotation.z = -a;
      S.scene.add(tick);
    }
    const arm = new THREE.Group();
    arm.position.y = top + 0.05;
    const rod = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 1.05, 8, 20), S.mat.ceramic("bone"));
    rod.position.y = 0.6;
    rod.castShadow = true;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.13, 28, 20), S.mat.glow("amber", 2.4));
    hand.position.y = 1.22;
    const hub = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 16), S.mat.metal("graphite"));
    arm.add(rod, hand, hub);
    S.scene.add(arm);
    S.camera.fov = 36;
    S.camera.position.set(0.3, 1.7, 4.8);
    S.target.set(0, 1.15, 0);
    return {
      update(t, on) {
        arm.rotation.z = -THREE.MathUtils.degToRad(angleAt(t, on));
      },
      hud(t, on) {
        const st = holdState(t);
        return {
          tag: on ? (st.holding ? "姿勢で止めている" : "次の姿勢へ移る") : "止まらずに流れ続ける",
          lines: [
            `角度 ${fmt.deg(angleAt(t, on), 0)} · 姿勢 ${st.pose + 1} / 4`,
            on ? "移動 0.5s · 止める 1.0s" : "止める時間 0s",
          ],
        };
      },
      select: [arm],
      backstage: { position: new THREE.Vector3(-4.2, 3.2, 3.8), target: new THREE.Vector3(0, 1, 0) },
    };
  },
};
export default demo;
