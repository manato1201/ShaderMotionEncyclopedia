// 陶器の釉薬(Three.js)
// GLSL は shaders/ceramic-glaze.glsl をそのまま読み込み、見出しで 2 段に分けて ShaderMaterial に渡す。
// uOn を 0 にすると比較の off「釉薬なしの素地」になる。
import * as THREE from "three";
import source from "../../../shaders/ceramic-glaze.glsl?raw";
import { splitStages } from "../../kit/glsl";
/** ループ秒数。シェーダーの時間係数はすべて整数周期なので、この秒数で頭と尻が一致する */
export const CERAMIC_GLAZE_LOOP = 8;
export function createCeramicGlazeMaterial(
  opts: { colorA?: THREE.ColorRepresentation; colorB?: THREE.ColorRepresentation; colorC?: THREE.ColorRepresentation } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: false,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: CERAMIC_GLAZE_LOOP },
      uOn: { value: 1 },
      uAmount: { value: 1.0 },
      uColorA: { value: new THREE.Color(opts.colorA ?? "#9fc8bb") },
      uColorB: { value: new THREE.Color(opts.colorB ?? "#2e6f63") },
      uColorC: { value: new THREE.Color(opts.colorC ?? "#cbb59a") },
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
