/* GGX鏡面反射(粗さで広がるハイライト)。比較の off は「Blinn-Phong の丸い山」、on は「GGX(D・G・F)」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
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
    const matL = studio.bind(S.track(createGgxSpecularMaterial({ base: "#8d939b", accent: "#ffb056" })));
    const matR = studio.bind(S.track(createGgxSpecularMaterial({ base: "#8d939b", accent: "#ffb056" })));
    (matL.uniforms.uRoughness as THREE.IUniform<number>).value = 0.18;
    (matR.uniforms.uRoughness as THREE.IUniform<number>).value = 0.62;
    const mats = [matL, mat, matR];
    const xs = [-1.08, 0, 1.08];
    const rs = [0.46, 0.58, 0.46];
    let hero: THREE.Object3D = stage;
    xs.forEach((x, i) => {
      const s = new THREE.Mesh(new THREE.SphereGeometry(rs[i]!, 64, 48), mats[i]!);
      s.position.set(x, 0.72, 0);
      s.castShadow = true;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.3, 24), S.mat.matte("graphite"));
      post.position.set(x, 0.15, 0);
      stage.add(s, post);
      if (i === 1) hero = s;
    });
    S.scene.add(stage, S.props.mark(1.6, "amber"));

    S.camera.fov = 32;
    S.camera.position.set(0.4, 1.45, 4.9);
    S.target.set(0, 0.75, 0);

    return {
      update(t, on) {
        const a = (t / 8) * TAU;
        stage.rotation.y = Math.sin(a) * 0.35; // ±20° の揺れ
        u.uOn!.value = on ? 1 : 0;
      },
      hud(_t, on) {
        return {
          tag: on ? "GGX:D·G·F / (4·N·L·N·V)" : "Blinn-Phong:(N·H)^64 の丸い山",
          lines: [
            `roughness ${fmt.num((matL.uniforms.uRoughness as THREE.IUniform<number>).value)} · ${fmt.num(u.uRoughness!.value)} · ${fmt.num((matR.uniforms.uRoughness as THREE.IUniform<number>).value)}`,
            `F0 ${fmt.num(u.uF0!.value, 3)} · spec ${fmt.num(u.uSpecStrength!.value)}`,
          ],
        };
      },
      select: [hero],
      uniforms: [
        { key: "uRoughness", label: "粗さ roughness", min: 0.05, max: 0.9, step: 0.01, value: 0.38, digits: 2, apply: (v) => { u.uRoughness!.value = v; (matL.uniforms.uRoughness as THREE.IUniform<number>).value = Math.max(0.05, v - 0.2); (matR.uniforms.uRoughness as THREE.IUniform<number>).value = Math.min(0.9, v + 0.24); } },
        { key: "uF0", label: "正面の反射率 F0", min: 0.0, max: 0.3, step: 0.005, value: 0.04, digits: 3, apply: (v) => (u.uF0!.value = v) },
        { key: "uSpecStrength", label: "鏡面の強さ", min: 0.0, max: 2.0, step: 0.05, value: 1.0, digits: 2, apply: (v) => (u.uSpecStrength!.value = v) },
      ],
    };
  },
};
export default demo;
