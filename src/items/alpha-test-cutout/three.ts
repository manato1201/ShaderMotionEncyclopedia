// アルファテストの切り抜き(葉の板)(Three.js)
// GLSL は shaders/alpha-test-cutout.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 葉の形の透明度を式で作り、しきい値未満の画素をdiscardする。両面描画。
import * as THREE from "three";
import source from "../../../shaders/alpha-test-cutout.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createAlphaTestCutoutMaterial(
  opts: {
    base?: THREE.ColorRepresentation;
    accent?: THREE.ColorRepresentation;
  } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: true,
    uniforms: {
      uOn: { value: 1 },
      uCutoff: { value: 0.5 },
      uLeafScale: { value: 3 },
      uBaseColor: { value: new THREE.Color(opts.base ?? "#2f6b4f") },
      uAccentColor: { value: new THREE.Color(opts.accent ?? "#ffb056") },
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
