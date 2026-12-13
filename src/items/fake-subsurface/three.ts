// 疑似の透過光(薄い部分が光る)(Three.js)
// GLSL は shaders/fake-subsurface.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
import * as THREE from "three";
import source from "../../../shaders/fake-subsurface.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createFakeSubsurfaceMaterial(
  opts: {
    base?: THREE.ColorRepresentation;
    trans?: THREE.ColorRepresentation;
    power?: number;
    strength?: number;
  } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uOn: { value: 1 },
      uBaseColor: { value: new THREE.Color(opts.base ?? "#e8a184") },
      uTransColor: { value: new THREE.Color(opts.trans ?? "#ff7a3c") },
      uBackDir: { value: new THREE.Vector3(-0.55, 0.35, -0.76).normalize() },
      uTransPower: { value: opts.power ?? 4 },
      uTransStrength: { value: opts.strength ?? 1.2 },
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
