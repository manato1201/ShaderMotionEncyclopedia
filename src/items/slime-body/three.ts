// スライム(Three.js)
// GLSL は shaders/slime-body.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// uOn を 0 にすると効果なしの比較状態になる。
import * as THREE from "three";
import source from "../../../shaders/slime-body.glsl?raw";
import { splitStages } from "../../kit/glsl";

/** ループ秒数。シェーダーの時間係数はすべて整数周期なので、この秒数で頭と尻が一致する */
export const LOOP = 4;

export function createSlimeBodyMaterial(
  opts: { colorA?: THREE.ColorRepresentation; colorB?: THREE.ColorRepresentation; amount?: number } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    depthWrite: true,
    side: THREE.BackSide, // 箱の内側の面を描き、視点が中に入っても消えないようにする
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: LOOP },
      uOn: { value: 1 },
      uAmount: { value: opts.amount ?? 1.0 }, // 柔らかさ
      uColorA: { value: new THREE.Color(opts.colorA ?? "#57e389") },
      uColorB: { value: new THREE.Color(opts.colorB ?? "#1d7a4a") },
      // 光と霧(舞台に合わせて studio.bind で差し替える)
      uLightDir: { value: new THREE.Vector3(-0.4, 0.75, 0.5).normalize() },
      uLightColor: { value: new THREE.Color(1.4, 1.35, 1.3) },
      uSkyColor: { value: new THREE.Color(0.2, 0.25, 0.3) },
      uGroundColor: { value: new THREE.Color(0.02, 0.02, 0.02) },
      uFogColor: { value: new THREE.Color(0.005, 0.006, 0.008) },
      uFogNear: { value: 9 },
      uFogFar: { value: 30 },
    },
  });
}
