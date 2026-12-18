/* 動きを減らす代替表現(Three.js)
   移動を抑えても出現と順序が伝わる代替表現の芯。onはその場のフェード、offは大きく滑り込んで弾む(prefers-reduced-motionの考え方)。
   GLSL は shaders/reduced-motion-equivalence.glsl をそのまま読み込み、見出しで2段に分けて ShaderMaterial に渡す。
   uOn を 0 にすると比較の off 状態になる。 */
import * as THREE from "three";
import source from "../../../shaders/reduced-motion-equivalence.glsl?raw";
import { splitStages } from "../../kit/glsl";

export const REDUCEDMOTIONEQUIVALENCE_LOOP = 4;

export function createReducedMotionEquivalenceMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: 4 },
      uOn: { value: 1 },
      uAmount: { value: 1 },
      uColorA: { value: new THREE.Color("#9d174d") },
      uColorB: { value: new THREE.Color("#f9a8d4") },
      uColorC: { value: new THREE.Color("#60a5fa") },
    },
  });
}
