// ランニングサイクルを頂点シェーダーで動かす(GLSL)
// 走りの上下動と前傾を箱に付ける。off は静止したまま。
// Three.js の ShaderMaterial 用(position・normal・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;   // 秒
uniform float uLoop;   // @default 4
uniform float uOn;     // 比較用: 1 = 効果あり / 0 = なし // @default 1
varying vec3 vNormalW;
varying float vMask;
varying float vValue;

void main() {
  vec3 pos = position;
  float mask = (abs(position.x) < 0.31 && position.y > 0.0 && position.y < 1.61 && abs(position.z) < 0.31) ? 1.0 : 0.0;
  float value = 0.0;
  float a = 6.2831853 * 2.5 * mod(uTime, uLoop);
  float bob = (0.11 * abs(cos(a)) - 0.04) * uOn;
  value = bob;
  pos.y += mask * bob;
  pos.x += mask * (pos.y / 1.6) * 0.20 * uOn;
  pos.x += mask * (pos.y / 1.6) * -0.10 * sin(a) * uOn;
  pos.x += mask * 0.04 * sin(6.2831853 * mod(uTime, uLoop) / uLoop) * uOn; // ループ周期の小さな前後揺れ
  vValue = value;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vMask = mask;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(pos, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vMask;
varying float vValue;

void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = mix(vec3(0.55, 0.57, 0.60), vec3(0.25, 0.85, 0.78), vMask);
  gl_FragColor = vec4(base * (0.2 + 0.8 * ndl) + vMask * clamp(vValue, 0.0, 1.0) * 0.15, 1.0);
}
