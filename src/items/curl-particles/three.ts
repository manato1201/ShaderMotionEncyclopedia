// カールノイズの粒子(Three.js)
// GLSL は shaders/curl-particles.glsl をそのまま読み込み、見出し(//== vertex == など)で 2 段に分けて ShaderMaterial に渡す。
// 小さな多面体 1 つを InstancedMesh で数千個描く。位置はシェーダーが gl_InstanceID と時間だけで決めるので、
// CPU 側の粒の状態(速度・位置の積み上げ)はいらない。寿命はループ秒数を割り切る値にする。
import * as THREE from "three";
import source from "../../../shaders/curl-particles.glsl?raw";
import { splitStages } from "../../kit/glsl";

export function createCurlMaterial(opts: { loop: number; baseY: number }): THREE.ShaderMaterial {
  const { vertex, fragment } = splitStages(source);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uLoop: { value: opts.loop },
      uLife: { value: opts.loop / 2 },
      uRadius: { value: 0.55 },
      uBaseY: { value: opts.baseY },
      uRise: { value: 2.2 },
      uAmp: { value: 1.0 },
      uFreq: { value: 0.9 },
      uSize: { value: 0.016 },
      uCurlOn: { value: 1 },
      uColorA: { value: new THREE.Color("#3fd8c7") },
      uColorB: { value: new THREE.Color("#e4dfd6") },
      uGlow: { value: 1.6 },
      uLightDir: { value: new THREE.Vector3(-0.4, 0.75, 0.5).normalize() },
    },
  });
}

/** 粒の群れ(count 個)。位置はシェーダーで決まるので、元の形の範囲で切らない */
export function createParticles(material: THREE.ShaderMaterial, count: number): THREE.InstancedMesh {
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2), material, count);
  mesh.frustumCulled = false;
  return mesh;
}
