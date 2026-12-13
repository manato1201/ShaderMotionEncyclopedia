/* 同心円の輪(中心からの距離)。模様は物体の座標で取り、位相で漂わせてループを閉じる。
   比較の off は「まっすぐな縞」、on は「中心からの距離で輪にする」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createRadialRingsPatternMaterial } from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 8;

const demo: Demo = {
  id: "radial-rings-pattern",
  still: 1.6,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 50, focus: new THREE.Vector3(0, 0.7, 0) });
    const mat = studio.bind(S.track(createRadialRingsPatternMaterial({ a: "#2a2d33", b: "#e4dfd6", accent: "#ffb056" })));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const diskGroup = new THREE.Group();
    const disk = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.09, 96), mat);
    disk.rotation.x = Math.PI / 2;
    disk.castShadow = true;
    diskGroup.add(disk);
    diskGroup.position.set(-0.3, 0.85, 0);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.4, 96, 72), mat);
    ball.position.set(0.95, 0.4, 0.3);
    ball.castShadow = true;
    S.scene.add(diskGroup, ball);

    S.camera.fov = 30;
    S.camera.position.set(0.45, 1.55, 4.4);
    S.target.set(0.1, 0.62, 0);

    return {
      update(t, on) {
        const a = (t / LOOP) * TAU;
        u.uPhase!.value = a;
        u.uOn!.value = on ? 1 : 0;
        diskGroup.rotation.z = a;
        ball.rotation.y = a;
      },
      hud(t, on) {
        return {
          tag: on ? "中心からの距離で輪にする" : "まっすぐな縞",
          lines: [
            `scale ${fmt.num(u.uScale!.value, 1)} · phase ${fmt.deg((((t / LOOP) * 360) % 360 + 360) % 360)}`,
          ],
        };
      },
      select: [diskGroup],
      uniforms: [
        { key: "uScale", label: "模様の細かさ", min: 0.68, max: 4.25, step: 0.1, value: 1.7, digits: 1, apply: (v) => (u.uScale!.value = v) },
      ],
    };
  },
};
export default demo;
