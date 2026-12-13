// 法線マップ(凹凸の見せかけ)(Three.js)
// GLSL は shaders/normal-map-bump.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
import * as THREE from "three";
import source from "../../../shaders/normal-map-bump.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createNormalMapBumpMaterial(
  opts: {
    base?: THREE.ColorRepresentation;
    strength?: number;
    scale?: number;
  } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uOn: { value: 1 },
      uBaseColor: { value: new THREE.Color(opts.base ?? "#cfd8de") },
      uBumpStrength: { value: opts.strength ?? 1 },
      uBumpScale: { value: opts.scale ?? 6 },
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
