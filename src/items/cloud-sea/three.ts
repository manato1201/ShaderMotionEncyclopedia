// 雲海(Three.js)
// GLSL は shaders/cloud-sea.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// uOn を 0 にすると効果なしの比較状態になる。
import * as THREE from "three";
import source from "../../../shaders/cloud-sea.glsl?raw";
import { splitStages } from "../../kit/glsl";

/** ループ秒数。雲の流れは平行移動のため、終わりで頭の絵へ戻る */
export const LOOP = 12;

export function createCloudSeaMaterial(
  opts: { colorA?: THREE.ColorRepresentation; colorB?: THREE.ColorRepresentation; amount?: number } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: false,
    depthWrite: true,
    side: THREE.FrontSide,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: LOOP },
      uOn: { value: 1 },
      uAmount: { value: opts.amount ?? 1.0 }, // 雲の厚さ
      uColorA: { value: new THREE.Color(opts.colorA ?? "#ffd9a0") },
      uColorB: { value: new THREE.Color(opts.colorB ?? "#5a6f96") },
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
