// 雪の粒子(揺れながらゆっくり落ちる)(Three.js)
// GLSL は shaders/particle-snowfall.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 位置はシェーダーが番号と uTime だけで決めるので、CPU 側の粒の状態(速度・位置の積み上げ)はいらない。
import * as THREE from "three";
import source from "../../../shaders/particle-snowfall.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createParticleSnowfallMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true, depthWrite: false,
    
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: 8 },
      uOn: { value: 1 },
      uSway: { value: 1.0 }, // 揺れの大きさの倍率
      uSize: { value: 0.026 }, // 粒の大きさ(m)
      uColorA: { value: new THREE.Color("#e4dfd6") },
      uColorB: { value: new THREE.Color("#9fd8ff") },
      // 光と霧(舞台に合わせて studio.bind で差し替える)
      uLightDir: { value: new THREE.Vector3(-0.4, 0.75, 0.5).normalize() },
      uLightColor: { value: new THREE.Color(1.4, 1.35, 1.3) },
      uSkyColor: { value: new THREE.Color(0.2, 0.25, 0.3) },
      uGroundColor: { value: new THREE.Color(0.02, 0.02, 0.02) },
      uFogColor: { value: new THREE.Color(0.005, 0.006, 0.008) },
      uFogNear: { value: 9 },
      uFogFar: { value: 30 },
    },
  });
}

/** 主役の描画物。位置はシェーダーで決まるので、元の形の範囲で切らない */
export function createParticleSnowfallMesh(material: THREE.ShaderMaterial, count: number): THREE.InstancedMesh {
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2), material, count);
  mesh.frustumCulled = false;
  return mesh;
}
