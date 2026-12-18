// 窓の霜(Three.js)
// GLSL は shaders/frost-window.glsl をそのまま読み込み、見出しで 2 段に分けて ShaderMaterial に渡す。
// uOn を 0 にすると比較の off「澄んだガラス越しの夜空」になる。
import * as THREE from "three";
import source from "../../../shaders/frost-window.glsl?raw";
import { splitStages } from "../../kit/glsl";
/** ループ秒数。シェーダーの時間係数はすべて整数周期なので、この秒数で頭と尻が一致する */
export const FROST_WINDOW_LOOP = 8;
export function createFrostWindowMaterial(
  opts: { colorA?: THREE.ColorRepresentation; colorB?: THREE.ColorRepresentation; colorC?: THREE.ColorRepresentation } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: false,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: FROST_WINDOW_LOOP },
      uOn: { value: 1 },
      uAmount: { value: 0.62 },
      uColorA: { value: new THREE.Color(opts.colorA ?? "#0a1626") },
      uColorB: { value: new THREE.Color(opts.colorB ?? "#dfeef5") },
      uColorC: { value: new THREE.Color(opts.colorC ?? "#ffb056") },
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
