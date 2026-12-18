/* エラー時の横揺れ(入力フォーム)(Three.js)
   GLSL は shaders/error-feedback-distinctness.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
   uOn を 0 にすると比較の off になる。 */
import * as THREE from "three";
import source from "../../../shaders/error-feedback-distinctness.glsl?raw";
import { splitStages } from "../../kit/glsl";

/** ループ秒数。シェーダーの時間係数はすべて整数周期なので、この秒数で頭と尻が一致する */
export const LOOP = 10;

export function createErrorFeedbackDistinctnessMaterial(): THREE.ShaderMaterial {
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
