// 水面の波紋(広がって消える輪)(Three.js)
// GLSL は shaders/water-ripple-rings.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 位置はシェーダーが番号と uTime だけで決めるので、CPU 側の粒の状態(速度・位置の積み上げ)はいらない。
import * as THREE from "three";
import source from "../../../shaders/water-ripple-rings.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createWaterRippleRingsMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: 6 },
      uOn: { value: 1 },
      uRingWidth: { value: 0.045 }, // 輪の幅(m)
      uAmp: { value: 0.02 }, // 波の高さと明るさ(m)
      uColorA: { value: new THREE.Color("#14555c") },
      uColorB: { value: new THREE.Color("#3fd8c7") },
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
export function createWaterRippleRingsMesh(material: THREE.ShaderMaterial): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 3.5, 128, 128).rotateX(-Math.PI / 2), material);
  mesh.frustumCulled = false;
  return mesh;
}
