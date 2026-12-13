// クリアコート層(下地の上に薄い艶)(Three.js)
// GLSL は shaders/clearcoat-layer.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 下地の拡散・鏡面に、粗さの違う透明層の鏡面と環境反射を足す二層計算。
import * as THREE from "three";
import source from "../../../shaders/clearcoat-layer.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createClearcoatLayerMaterial(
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
      uCoat: { value: 1.0 },
      uCoatRough: { value: 0.08 },
      uBaseColor: { value: new THREE.Color(opts.base ?? "#7a2226") },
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
