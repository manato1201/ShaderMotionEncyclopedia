/* 木目。台座の上の丸太で、切り口に年輪、側面に縦の筋が出る。比較の off は「縞なし」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createWoodRingsMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "wood-rings",
  still: 3,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 50, focus: new THREE.Vector3(0, 0.9, 0) });
    const ped = S.props.pedestal(0.85, 0.55, "amber");
    S.scene.add(ped, S.props.mark(1.3, "amber"));
    const top = ped.userData.top as number;
    const mat = studio.bind(createWoodRingsMaterial());
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.35, 96, 24), mat);
    log.position.y = top + 0.72;
    log.castShadow = true;
    S.scene.add(log);
    S.camera.fov = 30;
    S.camera.position.set(2.5, 2.6, 3.5);
    S.target.set(0, top + 0.6, 0);
    const basePos = S.camera.position.clone();
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        const a = (t / 6) * TAU;
        log.rotation.y = Math.sin(a) * 0.35;  // ループの頭と尻で一致させる
        const sway = Math.sin(a) * 0.08;
        S.camera.position.set(
          basePos.x * Math.cos(sway) - basePos.z * Math.sin(sway),
          basePos.y,
          basePos.x * Math.sin(sway) + basePos.z * Math.cos(sway),
        );
      },
      hud(_t, on) {
        return {
          tag: on ? "年輪の同心円をゆがめる" : "縞なし",
          lines: [
            on ? `freq ${fmt.num(u.uRingFreq!.value, 0)} · warp ${fmt.num(u.uWarp!.value, 2)}` : "sin を使わない",
          ],
        };
      },
      select: [log],
      uniforms: [
        { key: "uRingFreq", label: "年輪の細かさ", min: 10, max: 120, step: 1, value: 55, digits: 0, apply: (v) => (u.uRingFreq!.value = v) },
        { key: "uWarp", label: "ゆがみ", min: 0, max: 0.4, step: 0.005, value: 0.12, digits: 3, apply: (v) => (u.uWarp!.value = v) },
        { key: "uNoiseScale", label: "ゆがみの細かさ", min: 0.5, max: 8, step: 0.1, value: 2.6, digits: 1, apply: (v) => (u.uNoiseScale!.value = v) },
      ],
    };
  },
};
export default demo;
