/* SDFで縁取り・膨張(距離一定の輪郭)(Three.js)
   符号付き距離場dから距離一定の輪郭(d=constの等値線)を直接取り出す芯。offは粗いボクセル化で縁がギザギザになる。
   GLSL は shaders/sdf-isoline-field.glsl をそのまま読み込み、見出しで2段に分けて ShaderMaterial に渡す。
   uOn を 0 にすると比較の off 状態になる。 */
import * as THREE from "three";
import source from "../../../shaders/sdf-isoline-field.glsl?raw";
import { splitStages } from "../../kit/glsl";

export const SDFISOLINEFIELD_LOOP = 4;

export function createSdfIsolineFieldMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: 4 },
      uOn: { value: 1 },
      uAmount: { value: 1 },
      uColorA: { value: new THREE.Color("#e4572e") },
      uColorB: { value: new THREE.Color("#f2a541") },
      uColorC: { value: new THREE.Color("#2e86ab") },
    },
  });
}
