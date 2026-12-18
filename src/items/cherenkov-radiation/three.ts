/* チェレンコフ放射(Three.js)
   水中で媒質中の光速を超えた荷電粒子は、進行方向に対して決まった開き角の
   円錐面で光を放つ。水の屈折率 n=1.33、速度 β=0.9 なら cosθ=1/(nβ) から θ≈33°。
   原子炉の使用済み燃料プールが青く光るのはこの光。 */
import * as THREE from "three";

export const CHERENKOV_LOOP = 6;
export const REFRACTIVE_INDEX = 1.33;
export const BETA = 0.9;
/** 円錐の半開き角 [rad] */
export const CONE_ANGLE = Math.acos(1 / (REFRACTIVE_INDEX * BETA));

/** 粒子の後方へ開く青い円錐(加算合成)。軸は +Y、頂点が原点 */
export function coneMaterial(opacity: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uOpacity: { value: opacity } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform float uOpacity;
      void main() {
        // 頂点(uv.y=1)で最も明るく、裾へ向けて消える。円周方向の筋で水の揺らぎを出す
        float fade = pow(vUv.y, 1.6);
        float streak = 0.75 + 0.25 * sin(vUv.x * 6.2831 * 14.0);
        vec3 col = mix(vec3(0.05, 0.35, 1.0), vec3(0.45, 0.8, 1.0), vUv.y);
        gl_FragColor = vec4(col * fade * streak * uOpacity, 1.0);
      }`,
  });
}
