// ディテール法線の合成(粗い凹凸+細かい凹凸)(Three.js)
// GLSL は shaders/detail-normal-blend.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 高さの勾配から二つの法線を作り、Whiteout方式で合成して接空間から戻す。
import * as THREE from "three";
import source from "../../../shaders/detail-normal-blend.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createDetailNormalBlendMaterial(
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
      uDetailStrength: { value: 0.65 },
      uDetailScale: { value: 18 },
      uBaseColor: { value: new THREE.Color(opts.base ?? "#6b6f66") },
      uAccentColor: { value: new THREE.Color(opts.accent ?? "#3fd8c7") },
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
