/* ゲルストナー波の海面(Three.js)
   GLSL は shaders/gerstner-wave-displacement.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
   uOn を 0 にすると比較の off になる。 */
import * as THREE from "three";
import source from "../../../shaders/gerstner-wave-displacement.glsl?raw";
import { splitStages } from "../../kit/glsl";

/** ループ秒数。シェーダーの時間係数はすべて整数周期なので、この秒数で頭と尻が一致する */
export const LOOP = 5;

export function createGerstnerWaveDisplacementMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: LOOP },
      uOn: { value: 1 },
    },
  });
}
