/* IBL(環境マップによる照明)。比較の off は「環境光なし(拡散+直接光)」、on は「環境マップで照らす」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createIblEnvironmentMapMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "ibl-environment-map",
  still: 1.2,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -38, keyElevation: 46, keyIntensity: 1.6, rim: 0.4, env: 0.1, focus: new THREE.Vector3(0, 0.8, 0) });
    const mat = studio.bind(
      S.track(createIblEnvironmentMapMaterial({ base: "#c9a86a", accent: "#3fd8c7" })),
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
    const matL = studio.bind(S.track(createIblEnvironmentMapMaterial({ base: "#d8dde3", accent: "#3fd8c7" })));
    const matR = studio.bind(S.track(createIblEnvironmentMapMaterial({ base: "#b87355", accent: "#3fd8c7" })));
    (matL.uniforms.uRoughness as THREE.IUniform<number>).value = 0.1;
    (matR.uniforms.uRoughness as THREE.IUniform<number>).value = 0.45;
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
    S.scene.add(stage, S.props.mark(1.6, "teal"));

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
          tag: on ? "環境マップを粗さでぼかして照らす" : "環境光なし",
          lines: [
            `roughness ${fmt.num((matL.uniforms.uRoughness as THREE.IUniform<number>).value)} · ${fmt.num(u.uRoughness!.value)} · ${fmt.num((matR.uniforms.uRoughness as THREE.IUniform<number>).value)}`,
            `metalness ${fmt.num(u.uMetalness!.value)} · env ${fmt.num(u.uEnvStrength!.value)}`,
          ],
        };
      },
      select: [hero],
      uniforms: [
        { key: "uRoughness", label: "粗さ roughness", min: 0.03, max: 0.9, step: 0.01, value: 0.25, digits: 2, apply: (v) => { u.uRoughness!.value = v; (matL.uniforms.uRoughness as THREE.IUniform<number>).value = Math.max(0.03, v - 0.15); (matR.uniforms.uRoughness as THREE.IUniform<number>).value = Math.min(0.9, v + 0.2); } },
        { key: "uMetalness", label: "金属らしさ", min: 0.0, max: 1.0, step: 0.05, value: 0.9, digits: 2, apply: (v) => { u.uMetalness!.value = v; (matL.uniforms.uMetalness as THREE.IUniform<number>).value = v; (matR.uniforms.uMetalness as THREE.IUniform<number>).value = v; } },
        { key: "uEnvStrength", label: "環境光の強さ", min: 0.0, max: 2.0, step: 0.05, value: 1.0, digits: 2, apply: (v) => { u.uEnvStrength!.value = v; (matL.uniforms.uEnvStrength as THREE.IUniform<number>).value = v; (matR.uniforms.uEnvStrength as THREE.IUniform<number>).value = v; } },
      ],
    };
  },
};
export default demo;
