// 鏡の結露(Three.js)
// GLSL は shaders/condensation-mirror.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 映り込み(窓の明かりと人影)の上に、ノイズの濃淡を持つ曇りと格子状の水滴を重ね、動く拭き跡の帯で曇りを消す。
// uOn を 0 にすると「拭きたての鏡」になる(比較用)。
import * as THREE from "three";
import source from "../../../shaders/condensation-mirror.glsl?raw";
import { splitStages } from "../../kit/glsl";

/** ループ秒数。シェーダーの時間係数はすべて整数周期なので、この秒数で頭と尻が一致する */
export const CONDENSATION_MIRROR_LOOP = 8;

export function createCondensationMirrorMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: CONDENSATION_MIRROR_LOOP },
      uOn: { value: 1 },
      uFogAmt: { value: 0.85 },
      uDropAmt: { value: 0.7 },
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
