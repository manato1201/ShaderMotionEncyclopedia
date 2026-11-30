// 回り込む光(ラップ照明)(Three.js)
// GLSL は shaders/wrap-lighting.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// uWrap(回り込みの量)を 0 にすると、ふつうの拡散と同じになる。
import * as THREE from "three";
import source from "../../../shaders/wrap-lighting.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createWrapMaterial(
  opts: {
    base?: THREE.ColorRepresentation;
    scatter?: THREE.ColorRepresentation;
  } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    side: THREE.DoubleSide, // 布の裏側も描く(裏は法線を反転して照らす)
    uniforms: {
      uBaseColor: { value: new THREE.Color(opts.base ?? "#ece8e1") },
      uScatterColor: { value: new THREE.Color(opts.scatter ?? "#ffb056") },
      uWrap: { value: 0.5 },
      uScatter: { value: 0.6 },
      uWrapOn: { value: 1 },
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
