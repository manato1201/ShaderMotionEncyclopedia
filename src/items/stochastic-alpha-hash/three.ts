// 確率的アルファ(ハッシュで画素を間引く)(Three.js)
// GLSL は shaders/stochastic-alpha-hash.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 画面座標のハッシュと透明度を比べ、残す画素だけを描く。深度は書く。
import * as THREE from "three";
import source from "../../../shaders/stochastic-alpha-hash.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createStochasticAlphaHashMaterial(
  opts: {
    base?: THREE.ColorRepresentation;
    accent?: THREE.ColorRepresentation;
  } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    depthWrite: true,
    uniforms: {
      uOn: { value: 1 },
      uAlphaMax: { value: 0.9 },
      uCellSize: { value: 1 },
      uBaseColor: { value: new THREE.Color(opts.base ?? "#8d939b") },
      uAccentColor: { value: new THREE.Color(opts.accent ?? "#9a8cff") },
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
