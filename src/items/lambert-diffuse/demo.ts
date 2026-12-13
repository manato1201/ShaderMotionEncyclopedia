/* ランバート拡散(N·L の基本)。比較の off は「法線によらない一様な明るさ」、on は「max(N·L, 0) の拡散」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { applyMaterial, createLambertDiffuseMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "lambert-diffuse",
  still: 1.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 48, keyIntensity: 2.6, rim: 0.4, env: 0.12, focus: new THREE.Vector3(0, 0.8, 0) });
    const mat = studio.bind(
      S.track(createLambertDiffuseMaterial({ base: "#e4dfd6", accent: "#3fd8c7" })),
    );
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const stage = new THREE.Group();
    const disk = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.95, 0.08, 96), S.mat.matte("graphite"));
    disk.position.y = 0.04;
    disk.receiveShadow = true;
    const edge = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.008, 8, 160), S.mat.glow("teal", 1.6));
    edge.rotation.x = Math.PI / 2;
    edge.position.y = 0.082;
    stage.add(disk, edge);
    const hero = S.props.figure();
    applyMaterial(hero, mat);
    hero.position.set(-0.35, 0.08, 0);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.42, 64, 48), mat);
    ball.position.set(0.85, 0.52, 0.15);
    ball.castShadow = true;
    stage.add(hero, ball);
    S.scene.add(stage, S.props.mark(1.6, "teal"));

    S.camera.fov = 32;
    S.camera.position.set(0.4, 1.5, 4.8);
    S.target.set(0, 0.85, 0);

    return {
      update(t, on) {
        const a = (t / 8) * TAU;
        stage.rotation.y = a; // 8 秒で 1 回転
        u.uOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        return {
          tag: on ? "max(N·L, 0) で明るさを決める" : "法線によらない一様な明るさ",
          lines: [
            `diffuse ${fmt.num(u.uDiffuseStrength!.value)} · ambient ${fmt.num(u.uAmbient!.value)}`,
            `turntable ${fmt.deg(((t / 8) * 360) % 360)}`,
          ],
        };
      },
      select: [hero],
      uniforms: [
        { key: "uDiffuseStrength", label: "拡散の強さ", min: 0.0, max: 1.6, step: 0.05, value: 1.0, digits: 2, apply: (v) => (u.uDiffuseStrength!.value = v) },
        { key: "uAmbient", label: "環境光の量", min: 0.0, max: 1.0, step: 0.05, value: 0.35, digits: 2, apply: (v) => (u.uAmbient!.value = v) },
      ],
    };
  },
};
export default demo;
