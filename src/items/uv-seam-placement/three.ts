/* UVの継ぎ目を目立たない場所へ(Three.js)
   球面UVの切れ目(継ぎ目)を置く経度を選ぶ芯。onは裏側の海へ、offは正面の大陸へ継ぎ目が来て模様が断ち切れる。
   GLSL は shaders/uv-seam-placement.glsl をそのまま読み込み、見出しで2段に分けて ShaderMaterial に渡す。
   uOn を 0 にすると比較の off 状態になる。 */
import * as THREE from "three";
import source from "../../../shaders/uv-seam-placement.glsl?raw";
import { splitStages } from "../../kit/glsl";

export const UVSEAMPLACEMENT_LOOP = 8;

export function createUvSeamPlacementMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: 8 },
      uOn: { value: 1 },
      uAmount: { value: 1 },
      uColorA: { value: new THREE.Color("#9b5de5") },
      uColorB: { value: new THREE.Color("#f15bb5") },
      uColorC: { value: new THREE.Color("#fee440") },
    },
  });
}
