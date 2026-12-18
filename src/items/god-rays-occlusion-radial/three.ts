/* ゴッドレイ(木漏れ日の光の筋, Three.js)
   太陽の光は木々の隙間を通った分だけが筋になって伸びる。
   筋は光源から放射し、遮蔽物の影の方向では途切れる。 */
import * as THREE from "three";

export const GODRAYS_LOOP = 8;

/** 光の筋 1 本の素材。根元が明るく、先へ向けて消える加算合成 */
export function shaftMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uOpacity: { value: 0.5 }, uTime: { value: 0 }, uSeed: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform float uOpacity;
      uniform float uTime;
      uniform float uSeed;
      void main() {
        float across = sin(vUv.x * 3.14159);          // 横方向は中心が明るい
        float along = pow(vUv.y, 1.7);                 // 根元(上)が明るい
        float flicker = 0.85 + 0.15 * sin(uTime * 0.785 + uSeed * 17.0);
        vec3 col = vec3(1.0, 0.86, 0.58) * across * along * flicker * uOpacity;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
}
