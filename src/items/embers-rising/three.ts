// 舞い上がる火の粉(Three.js)
// GLSL は shaders/embers-rising.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 夜空と木立の影の前に、格子ごとの点が上昇・横揺れ・明滅する火の粉を 3 層重ね、火元の明かりを下に置く。
// uOn を 0 にすると「火の粉のない焚き火」になる(比較用)。
import * as THREE from "three";
import source from "../../../shaders/embers-rising.glsl?raw";
import { splitStages } from "../../kit/glsl";

/** ループ秒数。シェーダーの時間係数はすべて整数周期なので、この秒数で頭と尻が一致する */
export const EMBERS_RISING_LOOP = 8;

export function createEmbersRisingMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: EMBERS_RISING_LOOP },
      uOn: { value: 1 },
      uEmberAmt: { value: 0.8 },
      uRiseCycles: { value: 2 },
      // 光と霧(舞台に合わせて差し替える)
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
