// 薄膜の虹色(Three.js)
// 視線の角度で色相が回る薄膜。uTime で色相がゆっくり流れ、uOn で単色と比較する。
import * as THREE from "three";
import source from "../../../shaders/iridescent-film.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createIridescentFilmMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uOn: { value: 1 },
      uThickness: { value: 2.4 },
      uStrength: { value: 0.85 },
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
