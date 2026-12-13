// 粗さのムラ(指紋と汚れのつや消し)(Three.js)
// GLSL は shaders/roughness-variation.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 物体座標のノイズで粗さだけを変え、色と法線はそのままにする。
import * as THREE from "three";
import source from "../../../shaders/roughness-variation.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createRoughnessVariationMaterial(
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
      uVariation: { value: 0.5 },
      uSmudgeScale: { value: 3.0 },
      uBaseColor: { value: new THREE.Color(opts.base ?? "#2e343b") },
      uAccentColor: { value: new THREE.Color(opts.accent ?? "#9a8cff") },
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
