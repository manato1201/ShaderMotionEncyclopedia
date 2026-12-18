/* GGX鏡面反射(粗さで広がるハイライト)。比較の off は「Blinn-Phong の丸い山」、on は「GGX(D・G・F)」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { vaseGeometry } from "../../kit/forms";
import { createGgxSpecularMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "ggx-specular",
  still: 1.2,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -38, keyElevation: 46, keyIntensity: 2.8, rim: 0.5, env: 0.12, focus: new THREE.Vector3(0, 0.8, 0) });
    const mat = studio.bind(
      S.track(createGgxSpecularMaterial({ base: "#8d939b", accent: "#ffb056" })),
    );
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const stage = new THREE.Group();
    const disk = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.95, 0.08, 96), S.mat.matte("graphite"));
    disk.position.y = 0.04;
    disk.receiveShadow = true;
    const edge = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.008, 8, 160), S.mat.glow("amber", 1.6));
    edge.rotation.x = Math.PI / 2;
    edge.position.y = 0.082;
    stage.add(disk, edge);
    const vase = new THREE.Mesh(vaseGeometry(), mat);
    vase.position.y = 0.1;
    vase.scale.setScalar(1.15);
    vase.castShadow = true;
    stage.add(vase);
    S.scene.add(stage, S.props.mark(1.6, "amber"));
    // 粗さは中心値のまわりを往復する(1 つの形で、締まった点と広い照り返しを見比べる)
    let center = 0.38;
    const roughnessAt = (t: number) =>
      THREE.MathUtils.clamp(center - 0.28 * Math.cos((t / 8) * TAU), 0.05, 0.9);

    S.camera.fov = 32;
    S.camera.position.set(0.4, 1.7, 4.2);
    S.target.set(0, 0.85, 0);

    return {
      update(t, on) {
        stage.rotation.y = Math.sin((t / 8) * TAU) * 0.35; // ±20° の揺れ
        u.uRoughness!.value = roughnessAt(t);
        u.uOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        return {
          tag: on ? "GGX:D·G·F / (4·N·L·N·V)" : "Blinn-Phong:(N·H)^64 の丸い山",
          lines: [
            `roughness ${fmt.num(roughnessAt(t))}`,
            `F0 ${fmt.num(u.uF0!.value, 3)} · spec ${fmt.num(u.uSpecStrength!.value)}`,
          ],
        };
      },
      select: [vase],
      uniforms: [
        { key: "uRoughness", label: "粗さの中心", min: 0.33, max: 0.62, step: 0.01, value: 0.38, digits: 2, apply: (v) => (center = v) },
        { key: "uF0", label: "正面の反射率 F0", min: 0.0, max: 0.3, step: 0.005, value: 0.04, digits: 3, apply: (v) => (u.uF0!.value = v) },
        { key: "uSpecStrength", label: "鏡面の強さ", min: 0.0, max: 2.0, step: 0.05, value: 1.0, digits: 2, apply: (v) => (u.uSpecStrength!.value = v) },
      ],
    };
  },
};
export default demo;
