// 布の光沢(逆フレネル)(Three.js)
// 縁ほど光る逆フレネル。uOn で拡散だけと比較する。
import * as THREE from "three";
import source from "../../../shaders/fabric-sheen.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createFabricSheenMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uOn: { value: 1 },
      uSheenPower: { value: 2.5 },
      uSheenAmount: { value: 0.9 },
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
