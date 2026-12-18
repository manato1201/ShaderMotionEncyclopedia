/* ホワイトノイズ(砂嵐画面)(Three.js)
   画素ごとに無相関なハッシュ値を引くホワイトノイズの芯。全周波数に等しい成分を持つため最もざらつく。offは滑らかな放送画面。
   GLSL は shaders/white-noise-flat-spectrum.glsl をそのまま読み込み、見出しで2段に分けて ShaderMaterial に渡す。
   uOn を 0 にすると比較の off 状態になる。 */
import * as THREE from "three";
import source from "../../../shaders/white-noise-flat-spectrum.glsl?raw";
import { splitStages } from "../../kit/glsl";

export const WHITENOISEFLATSPECTRUM_LOOP = 6;

export function createWhiteNoiseFlatSpectrumMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: 6 },
      uOn: { value: 1 },
      uAmount: { value: 1 },
      uColorA: { value: new THREE.Color("#22223b") },
      uColorB: { value: new THREE.Color("#9a8c98") },
      uColorC: { value: new THREE.Color("#f2e9e4") },
    },
  });
}
