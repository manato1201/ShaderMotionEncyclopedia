// 半球の環境光(Three.js)
// GLSL は shaders/hemisphere-ambient.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
import * as THREE from "three";
import source from "../../../shaders/hemisphere-ambient.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createHemisphereAmbientMaterial(
  opts: {
    base?: THREE.ColorRepresentation;
    sky?: THREE.ColorRepresentation;
    ground?: THREE.ColorRepresentation;
    strength?: number;
  } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uOn: { value: 1 },
      uBaseColor: { value: new THREE.Color(opts.base ?? "#e4dfd6") },
      uSkyTint: { value: new THREE.Color(opts.sky ?? "#5ea9ff") },
      uGroundTint: { value: new THREE.Color(opts.ground ?? "#b06a35") },
      uAmbientStrength: { value: opts.strength ?? 2.6 },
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
