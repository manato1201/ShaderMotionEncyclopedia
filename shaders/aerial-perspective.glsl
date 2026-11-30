// 空気遠近をフラグメントシェーダーで足す(GLSL)
// 頂点でカメラからの距離 d を求め、ピクセルで物の色を空の色へ f = 1 − exp(−(σd)²) の割合で混ぜる(Three.js の FogExp2 と同じ式)。
// 空(背景)と霧を同じ色にすると、遠い物ほど彩度と明暗の差を失って空に溶ける。
// 動きの例として、uTime でカメラが前後に寄る(= 世界を Z に動かす)ので、近づいた物から色が戻ってくる。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;          // 秒
uniform float uLoop;          // @default 8
uniform float uDolly;         // @default 1.75

varying vec3 vNormalW;
varying float vDist;

void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  world.z += uDolly * (1.0 - cos(6.2831853 * uTime / uLoop));   // カメラが寄る分だけ世界を手前へ
  vec4 viewPos = viewMatrix * world;
  vDist = length(viewPos.xyz);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewPos;
}

//== fragment ==
uniform vec3 uHaze;           // @default 0.25,0.29,0.35
uniform vec3 uBase;           // @default 1,0.43,0.38
uniform float uDensity;       // @default 0.055

varying vec3 vNormalW;
varying float vDist;

void main() {
  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 col = uBase * (0.18 + 0.82 * ndl);
  float sd = uDensity * vDist;
  float f = 1.0 - exp(-sd * sd);             // 霧の割合(0 = 近い、1 = 空に溶ける)
  gl_FragColor = vec4(mix(col, uHaze, f), 1.0);
}
