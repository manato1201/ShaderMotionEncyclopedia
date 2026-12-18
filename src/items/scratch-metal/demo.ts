/* 金属の傷。作業台に立てかけた金属板に、浅い擦れと深い引っかき傷が入っている。
   光が小さく揺れて傷がきらめく。比較の off は「傷のない金属板」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, mod } from "../../kit/math";
import { LOOP, createScratchMetalMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "scratch-metal",
  still: 1.0,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -38, keyElevation: 46, keyIntensity: 2.4, rim: 1.0, env: 0.55, fogNear: 9, fogFar: 26, focus: new THREE.Vector3(0, 1.1, 0) });
    // 作業台
    const bench = S.props.block(3.6, 0.14, 1.7, S.mat.matte("#4c4238"));
    bench.position.set(0, 0.62, 0);
    for (const [x, z] of [[-1.6, -0.7], [1.6, -0.7], [-1.6, 0.7], [1.6, 0.7]] as const) {
      const leg = S.props.block(0.12, 0.62, 0.12, S.mat.metal("graphite"));
      leg.position.set(x, 0, z);
      S.scene.add(leg);
    }
    S.scene.add(bench);
    // 金属板(主役): 少し傾けて立てかける
    const plateMat = studio.bind(createScratchMetalMaterial());
    const plate = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.5, 0.06), plateMat);
    plate.position.set(-0.25, 1.52, -0.15);
    plate.rotation.x = -0.14;
    plate.rotation.y = 0.18;
    plate.castShadow = true;
    plate.receiveShadow = true;
    S.scene.add(plate);
    // 工具: ドライバーと金属の定規とボルト
    const driver = new THREE.Group();
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.34, 14), S.mat.plastic("#c23b2e"));
    grip.rotation.z = Math.PI / 2;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.42, 10), S.mat.chrome());
    shaft.rotation.z = Math.PI / 2;
    shaft.position.x = 0.38;
    driver.add(grip, shaft);
    driver.position.set(1.05, 0.81, 0.45);
    driver.rotation.y = -0.5;
    S.scene.add(driver);
    const ruler = S.props.block(0.9, 0.015, 0.09, S.mat.metal("stone"));
    ruler.position.set(0.85, 0.76, -0.35);
    ruler.rotation.y = 0.35;
    S.scene.add(ruler);
    for (let i = 0; i < 5; i++) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 6), S.mat.metal("stone"));
      bolt.position.set(-1.35 + i * 0.17, 0.785, 0.55 - (i % 2) * 0.12);
      bolt.castShadow = true;
      S.scene.add(bolt);
    }
    // 作業灯(光の揺れで傷がきらめく)
    const lamp = new THREE.PointLight("#ffe8c8", 14, 12, 1.8);
    lamp.position.set(-2.2, 3.0, 2.6);
    S.scene.add(lamp);
    const lampHead = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.3, 20, 1, true), S.mat.metal("graphite"));
    lampHead.position.copy(lamp.position);
    lampHead.rotation.x = 0.7;
    S.scene.add(lampHead);
    S.camera.fov = 37;
    S.camera.position.set(1.2, 2.1, 4.8);
    S.target.set(-0.1, 1.25, -0.1);
    const u = plateMat.uniforms as Record<string, THREE.IUniform<number>>;
    const lightDir = plateMat.uniforms.uLightDir!.value as THREE.Vector3;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        // 光の向きを 1 周期で小さく揺らす(傷のきらめき)
        const a = (t / LOOP) * TAU;
        lightDir.set(-0.45 + Math.sin(a) * 0.35, 0.72, 0.55 + Math.cos(a) * 0.2).normalize();
        lamp.position.x = -2.2 + Math.sin(a) * 0.9;
        lampHead.position.copy(lamp.position);
      },
      hud(t, on) {
        return {
          tag: on ? "傷の入った金属板" : "傷のない金属板",
          lines: [
            `t ${fmt.sec(mod(t, LOOP))} / ${LOOP}s`,
            on ? `scratch ${fmt.num(u.uScratch!.value, 2)} · 傷 3 方向` : "ヘアラインのみ",
          ],
        };
      },
      select: [plate],
      uniforms: [
        { key: "uScratch", label: "傷の量", min: 0, max: 1, step: 0.01, value: 0.65, digits: 2, apply: (v) => (u.uScratch!.value = v) },
      ],
    };
  },
};
export default demo;
