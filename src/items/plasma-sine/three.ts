// サインのプラズマ(Three.js)
// GLSL は shaders/plasma-sine.glsl をそのまま読み込み、見出しで 2 段に分けて ShaderMaterial に渡す。
// uPhase にループ 1 周で 2π 進む位相を入れると、模様が流れて継ぎ目なく戻る。
import * as THREE from "three";
import source from "../../../shaders/plasma-sine.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createPlasmaSineMaterial(
  opts: { base?: THREE.ColorRepresentation } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uPhase: { value: 0 },
      uScale: { value: 3.0 },
      uOn: { value: 1 },
      uBaseColor: { value: new THREE.Color(opts.base ?? "#3a7ca5") },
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
