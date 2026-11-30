// トライプラナー(Three.js)
// GLSL は shaders/triplanar-mapping.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// UV を使わないので、大きさも向きもばらばらな箱を積んでも 1 つの素材で模様がつながる。
import * as THREE from "three";
import source from "../../../shaders/triplanar-mapping.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createTriplanarMaterial(
  opts: {
    dark?: THREE.ColorRepresentation;
    light?: THREE.ColorRepresentation;
  } = {},
): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uScale: { value: 2.4 },
      uSharp: { value: 4 },
      uShowWeights: { value: 0 },
      uTriplanar: { value: 1 },
      uRockDark: { value: new THREE.Color(opts.dark ?? "#4a4c50") },
      uRockLight: { value: new THREE.Color(opts.light ?? "#b9b3a8") },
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
