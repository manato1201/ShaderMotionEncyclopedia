// 金属度・粗さマップ(質感の分布図)(Three.js)
// GLSL は shaders/metalness-roughness-map.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 分布図はテクスチャの代わりに区画の式で作り、金属度と粗さを画素ごとに決める。
import * as THREE from "three";
import source from "../../../shaders/metalness-roughness-map.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createMetalnessRoughnessMapMaterial(
  opts: {
    base?: THREE.ColorRepresentation;
    accent?: THREE.ColorRepresentation;
  } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uOn: { value: 1 },
      uCells: { value: 4 },
      uRoughMax: { value: 0.85 },
      uBaseColor: { value: new THREE.Color(opts.base ?? "#8d939b") },
      uAccentColor: { value: new THREE.Color(opts.accent ?? "#ffb056") },
      // 光と霧(舞台に合わせて差し替える)
      uLightDir: { value: new THREE.Vector3(-0.4, 0.75, 0.5).normalize() },
      uLightColor: { value: new THREE.Color(2.6, 2.5, 2.4) },
      uSkyColor: { value: new THREE.Color(0.2, 0.25, 0.3) },
      uGroundColor: { value: new THREE.Color(0.02, 0.02, 0.02) },
      uFogColor: { value: new THREE.Color(0.005, 0.006, 0.008) },
      uFogNear: { value: 9 },
      uFogFar: { value: 30 },
    },
  });
}
