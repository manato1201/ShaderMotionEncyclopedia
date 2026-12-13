// 濡れた表面(Three.js)
// 濡れると拡散が暗くなり鏡面が鋭くなる。uOn で乾いた面と比較する。
import * as THREE from "three";
import source from "../../../shaders/wet-surface.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createWetSurfaceMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uOn: { value: 1 },
      uWetness: { value: 1 },
      uDarken: { value: 0.55 },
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
