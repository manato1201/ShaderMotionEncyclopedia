// アイリス(円で閉じて開く)(Three.js)
// 画面いっぱいの板を 1 枚だけ最後に描き、「主役の画面上の位置」を中心にした円の外を塗りつぶす。
// 円の中心は頂点シェーダーで主役の世界座標を projectionMatrix · viewMatrix で写して求めるので、カメラが動いても主役を追う。
// 半径は「中心からいちばん遠い画面の角までの距離 × open」。open = 1 で全部見え、0 で閉じる。閉じている間に場面を入れ替える。
import * as THREE from "three";

const VERT = /* glsl */ `
uniform vec3 uCenter;
varying vec2 vNdc;
varying vec2 vCenter;
varying float vAspect;
void main() {
  vNdc = position.xy;                                    // 板は -1..1 の正方形 = 画面全体
  vec4 c = projectionMatrix * viewMatrix * vec4(uCenter, 1.0);
  vCenter = c.xy / c.w;                                  // 主役の画面上の位置(NDC)
  vAspect = projectionMatrix[1][1] / projectionMatrix[0][0];   // 画面の横 / 縦
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const FRAG = /* glsl */ `
uniform float uOpen;     // 0 = 閉じる、1 = 開く
uniform float uShow;     // 撮影カメラのときだけ 1
uniform vec3 uInk;       // 円の外の色
uniform vec3 uRim;       // 円の縁の色
varying vec2 vNdc;
varying vec2 vCenter;
varying float vAspect;
void main() {
  if (uShow < 0.5) discard;
  vec2 k = vec2(vAspect, 1.0);                           // 縦横比をそろえて真円にする
  float far = 0.0;
  far = max(far, length((vec2(-1.0, -1.0) - vCenter) * k));
  far = max(far, length((vec2( 1.0, -1.0) - vCenter) * k));
  far = max(far, length((vec2(-1.0,  1.0) - vCenter) * k));
  far = max(far, length((vec2( 1.0,  1.0) - vCenter) * k));
  float r = uOpen * far;
  float d = length((vNdc - vCenter) * k);
  float aa = fwidth(d);
  float outside = smoothstep(r - aa, r + aa, d);
  float rim = (1.0 - smoothstep(0.0, 0.006 + aa, abs(d - r))) * step(0.001, uOpen);
  vec3 col = mix(uInk, uRim, rim);
  gl_FragColor = vec4(col, max(outside, rim));
}`;

/** 0..1 のイージング(閉じ始めと開き終わりをゆっくり) */
export const irisEase = (x: number): number => {
  const v = Math.min(1, Math.max(0, x));
  return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
};

/**
 * アイリスの板を作る。shotCamera(撮影カメラ)で描くときだけ見え、ほかのカメラ(舞台裏など)では消える。
 * 色は線形の値(HDR に描くなら縁を 1 より明るくすると光る)。
 */
export function createIris(
  shotCamera: THREE.Camera,
  ink: THREE.ColorRepresentation,
  rim: THREE.ColorRepresentation,
) {
  const uniforms = {
    uCenter: { value: new THREE.Vector3() },
    uOpen: { value: 1 },
    uShow: { value: 0 },
    uInk: { value: new THREE.Color(ink) },
    uRim: { value: new THREE.Color(rim) },
  };
  const material = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 1000; // いちばん最後に重ねる
  let active = false;
  mesh.onBeforeRender = (_r, _s, camera) => {
    uniforms.uShow.value = active && camera === shotCamera ? 1 : 0;
  };
  return {
    mesh,
    /** open: 0..1、center: 主役の世界座標 */
    set(open: number, center: THREE.Vector3) {
      active = open < 1;
      uniforms.uOpen.value = open;
      uniforms.uCenter.value.copy(center);
    },
  };
}
