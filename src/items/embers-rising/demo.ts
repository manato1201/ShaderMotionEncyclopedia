/* 舞い上がる火の粉。丸太と石で囲んだ焚き火の上を火の粉が漂う。
   比較の off は「火の粉のない焚き火」(炎の明かりだけ)。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { EMBERS_RISING_LOOP, createEmbersRisingMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "embers-rising",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 40, keyIntensity: 0.7, env: 0.08, fogNear: 8, fogFar: 24, focus: new THREE.Vector3(0, 0.8, -0.5) });
    const skyMat = studio.bind(createEmbersRisingMaterial());
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 4.3), skyMat);
    plate.position.set(0, 1.95, -2.4);
    S.scene.add(plate);
    // 石の囲いと丸太
    const stoneMat = S.mat.matte("#5a5e63");
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      const stone = new THREE.Mesh(new THREE.IcosahedronGeometry(0.17, 0), stoneMat);
      stone.position.set(Math.cos(a) * 0.85, 0.10, -0.35 + Math.sin(a) * 0.62);
      stone.scale.y = 0.65;
      stone.rotation.y = a * 2.3;
      stone.castShadow = true;
      S.scene.add(stone);
    }
    const logMat = S.mat.matte("#4a3320");
    const emberMat = S.mat.glow("#ff6a1a", 2.2);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU + 0.4;
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 1.05, 14), i === 0 ? emberMat : logMat);
      log.position.set(Math.cos(a) * 0.22, 0.20, -0.35 + Math.sin(a) * 0.16);
      log.rotation.set(Math.PI / 2.6, 0, a);
      log.castShadow = true;
      S.scene.add(log);
    }
    // 焚き火の明かり
    const fireLight = new THREE.PointLight("#ff7a26", 14, 7, 1.8);
    fireLight.position.set(0, 0.65, -0.2);
    S.scene.add(fireLight);
    // 座る人影と丸太の椅子
    const figure = S.props.figure("ink");
    figure.scale.setScalar(0.82);
    figure.position.set(1.55, 0.18, 0.35);
    figure.rotation.y = -0.7;
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.42, 20), logMat);
    seat.position.set(1.55, 0.21, 0.35);
    seat.castShadow = true;
    S.scene.add(figure, seat);

    S.camera.fov = 37;
    S.camera.position.set(0.4, 1.55, 4.2);
    S.target.set(0, 1.15, -0.6);
    const u = skyMat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        const ang = (t / EMBERS_RISING_LOOP) * TAU;
        fireLight.intensity = (on ? 14 : 8) * (0.82 + 0.18 * Math.sin(ang * 7) * Math.sin(ang * 3 + 1.3));
      },
      hud(t, on) {
        return {
          tag: on ? "舞い上がる火の粉" : "火の粉のない焚き火",
          lines: [
            `t ${fmt.sec(t % EMBERS_RISING_LOOP)} / ${EMBERS_RISING_LOOP}s`,
            on ? `emberAmt ${fmt.num(u.uEmberAmt!.value)} · 上昇 ${fmt.num(u.uRiseCycles!.value, 0)}周/loop · 3層` : "炎の明かりだけ",
          ],
        };
      },
      select: [plate],
      uniforms: [
        { key: "uEmberAmt", label: "火の粉の量", min: 0, max: 1, step: 0.05, value: 0.8, digits: 2, apply: (v) => (u.uEmberAmt!.value = v) },
        { key: "uRiseCycles", label: "上昇の速さ(周/loop)", min: 1, max: 4, step: 1, value: 2, digits: 0, apply: (v) => (u.uRiseCycles!.value = v) },
      ],
    };
  },
};
export default demo;
