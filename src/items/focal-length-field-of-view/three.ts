/* 焦点距離と画角(24〜85mm)(Three.js)
   GLSL は shaders/focal-length-field-of-view.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
   uOn を 0 にすると比較の off になる。 */
import * as THREE from "three";
import source from "../../../shaders/focal-length-field-of-view.glsl?raw";
import { splitStages } from "../../kit/glsl";

/** ループ秒数。シェーダーの時間係数はすべて整数周期なので、この秒数で頭と尻が一致する */
export const LOOP = 10;

export function createFocalLengthFieldOfViewMaterial(): THREE.ShaderMaterial {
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
