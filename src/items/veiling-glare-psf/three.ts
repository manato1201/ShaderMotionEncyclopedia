/* ベイリンググレア(白っぽい霞)(Three.js)
   強い光がレンズ内で広い裾を持つPSFで画面全体へ散り、暗部を持ち上げるベイリンググレアの芯。
   GLSL は shaders/veiling-glare-psf.glsl をそのまま読み込み、見出しで2段に分けて ShaderMaterial に渡す。
   uOn を 0 にすると比較の off 状態になる。 */
import * as THREE from "three";
import source from "../../../shaders/veiling-glare-psf.glsl?raw";
import { splitStages } from "../../kit/glsl";

export const VEILINGGLAREPSF_LOOP = 5;

export function createVeilingGlarePsfMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: 5 },
      uOn: { value: 1 },
      uAmount: { value: 1 },
      uColorA: { value: new THREE.Color("#0f4c5c") },
      uColorB: { value: new THREE.Color("#2a9d8f") },
      uColorC: { value: new THREE.Color("#e9c46a") },
    },
  });
}
