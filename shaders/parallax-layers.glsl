// 層の視差を頂点シェーダーで再現する(GLSL)
// カメラを横へ平行に動かす(トラック)ビュー行列をシェーダーの中で組む。画面の上の速さは距離 d に反比例するので、
// 近い物ほど速く流れる。uFlatten = 1 にすると、各点を camX · (1 − d / dRef) だけカメラと一緒に動かし、
// どの距離の物も基準の距離 dRef の物と同じ速さで流れる(視差が消える。比較用)。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・projectionMatrix は Three.js が渡す(ビュー行列は自分で組む)。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;          // 秒
uniform float uLoop;          // @default 8
uniform float uAmplitude;     // @default 2.2
uniform float uRefDepth;      // @default 7
uniform float uFlatten;       // @default 0
uniform vec3 uEye;            // @default 0,1.5,7

varying vec3 vNormalW;
varying float vDepth;

void main() {
  float camX = uAmplitude * cos(6.2831853 * uTime / uLoop);
  vec3 eye = uEye + vec3(camX, 0.0, 0.0);

  vec4 world = modelMatrix * vec4(position, 1.0);
  float d = eye.z - world.z;                       // カメラは -Z を向くので、奥行きは Z の差
  world.x += uFlatten * camX * (1.0 - d / uRefDepth);

  // 向きを変えない平行移動のカメラ: ビュー行列は「目の位置を引くだけ」
  vec4 viewPos = vec4(world.xyz - eye, 1.0);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vDepth = d;
  gl_Position = projectionMatrix * viewPos;
}

//== fragment ==
varying vec3 vNormalW;
varying float vDepth;

void main() {
  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 col = vec3(0.89, 0.87, 0.84) * (0.15 + 0.85 * ndl);
  col = mix(col, vec3(0.12, 0.13, 0.15), clamp(vDepth / 30.0, 0.0, 1.0));   // 遠い層ほど沈める
  gl_FragColor = vec4(col, 1.0);
}
