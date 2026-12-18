// 落ち葉の粒子(ひらひらと舞い落ちる)(Three.js)
// GLSL は shaders/particle-leaves.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 位置はシェーダーが番号と uTime だけで決めるので、CPU 側の粒の状態(速度・位置の積み上げ)はいらない。
import * as THREE from "three";
import source from "../../../shaders/particle-leaves.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createParticleLeavesMaterial(): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    side: THREE.DoubleSide, // 葉の形は discard で切り抜く(不透明)
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: 8 },
      uOn: { value: 1 },
      uFlutter: { value: 1.0 }, // 回転の速さの倍率
      uSway: { value: 1.0 }, // 横揺れの大きさの倍率
      uColorA: { value: new THREE.Color("#ffb056") },
      uColorB: { value: new THREE.Color("#ff6f61") },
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
export function createParticleLeavesMesh(material: THREE.ShaderMaterial, count: number): THREE.InstancedMesh {
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 1.3, 6, 2).rotateX(-Math.PI / 2), material, count);
  mesh.frustumCulled = false;
  return mesh;
}
