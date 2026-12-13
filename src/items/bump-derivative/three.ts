// 微分バンプ(高さの画面微分で法線を曲げる)(Three.js)
// GLSL は shaders/bump-derivative.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 高さ関数の画面微分と位置の微分から、法線の摂動をその場で組み立てる。
import * as THREE from "three";
import source from "../../../shaders/bump-derivative.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createBumpDerivativeMaterial(
  opts: {
    base?: THREE.ColorRepresentation;
    accent?: THREE.ColorRepresentation;
  } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uOn: { value: 1 },
      uBumpStrength: { value: 1.5 },
      uPatternScale: { value: 34 },
      uBaseColor: { value: new THREE.Color(opts.base ?? "#9aa0a3") },
      uAccentColor: { value: new THREE.Color(opts.accent ?? "#ff6f61") },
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
