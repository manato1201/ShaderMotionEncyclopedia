// 接線方向の異方性(円盤の筋に沿う光)(Three.js)
// GLSL は shaders/tangent-flow-anisotropy.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 同心円の接線方向へハイライトを引き伸ばすKajiya-Kay型の近似。
import * as THREE from "three";
import source from "../../../shaders/tangent-flow-anisotropy.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createTangentFlowAnisotropyMaterial(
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
      uAnisotropy: { value: 0.85 },
      uShininess: { value: 90 },
      uBaseColor: { value: new THREE.Color(opts.base ?? "#b9bec6") },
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
