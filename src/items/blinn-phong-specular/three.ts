// 鏡面反射(Phong と Blinn-Phong)(Three.js)
// GLSL は shaders/blinn-phong-specular.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
import * as THREE from "three";
import source from "../../../shaders/blinn-phong-specular.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createBlinnPhongMaterial(
  opts: {
    base?: THREE.ColorRepresentation;
    shininess?: number;
    specStrength?: number;
  } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uOn: { value: 1 },
      uBaseColor: { value: new THREE.Color(opts.base ?? "#7fb2c9") },
      uShininess: { value: opts.shininess ?? 64 },
      uSpecStrength: { value: opts.specStrength ?? 0.55 },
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
