/* グーローシェーディング(頂点で光を計算)。比較の off は「画素ごとの計算」、on は「頂点ごとの計算+色の補間」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createGouraudVertexLightingMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "gouraud-vertex-lighting",
  still: 1.2,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 50, keyIntensity: 2.6, rim: 0.4, env: 0.12, focus: new THREE.Vector3(0, 0.8, 0) });
    const mat = studio.bind(
      S.track(createGouraudVertexLightingMaterial({ base: "#7fa8b8", accent: "#3fd8c7" })),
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
    const hero = new THREE.Mesh(new THREE.IcosahedronGeometry(0.82, 1), mat);
    hero.position.set(-0.35, 0.95, 0);
    hero.castShadow = true;
    const octa = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), mat);
    octa.position.set(0.95, 0.55, 0.3);
    octa.castShadow = true;
    stage.add(hero, octa);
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
      hud(_t, on) {
        return {
          tag: on ? "頂点で計算し、色を補間する" : "画素ごとに計算する",
          lines: [
            `shininess ${fmt.num(u.uShininess!.value, 0)} · spec ${fmt.num(u.uSpecStrength!.value)}`,
            `detail 1 · vertex only`,
          ],
        };
      },
      select: [hero],
      uniforms: [
        { key: "uShininess", label: "指数 shininess", min: 4.0, max: 192.0, step: 1.0, value: 48.0, digits: 0, apply: (v) => (u.uShininess!.value = v) },
        { key: "uSpecStrength", label: "鏡面の強さ", min: 0.0, max: 1.6, step: 0.05, value: 0.9, digits: 2, apply: (v) => (u.uSpecStrength!.value = v) },
      ],
    };
  },
};
export default demo;
