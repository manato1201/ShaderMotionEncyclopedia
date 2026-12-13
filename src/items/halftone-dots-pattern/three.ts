// ハーフトーン(点の大きさで濃淡)(Three.js)
// GLSL は shaders/halftone-dots-pattern.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// uPhase(ラジアン)を時間で 0 → 2π と進めると模様が漂い、ループの頭と尻で同じ絵に戻る。
import * as THREE from "three";
import source from "../../../shaders/halftone-dots-pattern.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createHalftoneDotsPatternMaterial(
  opts: {
    a?: THREE.ColorRepresentation;
    b?: THREE.ColorRepresentation;
    accent?: THREE.ColorRepresentation;
  } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uScale: { value: 4.2 },
      uPhase: { value: 0 },
      uOn: { value: 1 },
      uColorA: { value: new THREE.Color(opts.a ?? "#2a2d33") },
      uColorB: { value: new THREE.Color(opts.b ?? "#e4dfd6") },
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
