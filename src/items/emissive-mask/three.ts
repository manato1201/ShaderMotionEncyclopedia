// 発光マスク(光る配線だけを光らせる)(Three.js)
// GLSL は shaders/emissive-mask.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 格子と交点の式でマスクを作り、発光色にだけ掛ける。
import * as THREE from "three";
import source from "../../../shaders/emissive-mask.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createEmissiveMaskMaterial(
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
      uEmissiveStrength: { value: 2.4 },
      uLineWidth: { value: 0.035 },
      uBaseColor: { value: new THREE.Color(opts.base ?? "#1d2126") },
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
