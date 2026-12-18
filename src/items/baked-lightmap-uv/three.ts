/* ライトマップ焼き込み(Three.js)
   第2UV(lightmap UV)へ事前計算した放射照度(窓光の溜まり+跳ね返り+隅の暗がり)を焼き、実行時はアルベドへ掛けるだけの芯。時間に依存しないのが焼き込みの証拠。
   GLSL は shaders/baked-lightmap-uv.glsl をそのまま読み込み、見出しで2段に分けて ShaderMaterial に渡す。
   uOn を 0 にすると比較の off 状態になる。 */
import * as THREE from "three";
import source from "../../../shaders/baked-lightmap-uv.glsl?raw";
import { splitStages } from "../../kit/glsl";

export const BAKEDLIGHTMAPUV_LOOP = 8;

export function createBakedLightmapUvMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: 8 },
      uOn: { value: 1 },
      uAmount: { value: 1 },
      uColorA: { value: new THREE.Color("#ef476f") },
      uColorB: { value: new THREE.Color("#118ab2") },
      uColorC: { value: new THREE.Color("#ffd166") },
    },
  });
}
