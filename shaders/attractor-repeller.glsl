// アトラクターとリペラーを頂点シェーダーで再現する(GLSL)
// インスタンス 300 個の粒子を、番号のハッシュと時間だけで渦巻かせ、
// 半径の倍率で中心へ吸い寄せ・外へ弾き飛ばす。回転は 2 周/ループ。
// @harness geometry=sphere radius=0.045 instances=300

//== vertex ==
uniform float uTime;   // 秒
uniform float uLoop;   // @default 6
varying vec3 vNormal;
varying float vSeed;
const float TAU = 6.28318530718;
float hash11(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float seg(float t, float a, float b) {
  float u = clamp((t - a) / (b - a), 0.0, 1.0);
  return u * u * (3.0 - 2.0 * u);
}
void main() {
  float x = mod(uTime, uLoop);
  float phase = x / uLoop;
  float radiusScale;
  if (x < 2.0) radiusScale = mix(1.0, 0.32, seg(x, 0.0, 2.0));
  else if (x < 3.0) radiusScale = 0.32;
  else if (x < 4.5) radiusScale = mix(0.32, 1.65, seg(x, 3.0, 4.5));
  else radiusScale = mix(1.65, 1.0, seg(x, 4.5, 6.0));
  float i = float(gl_InstanceID);
  float seed = hash11(i * 1.37 + 3.0);
  float seed2 = hash11(i * 2.91 + 11.0);
  vSeed = seed;
  float r = (0.55 + seed * 1.85) * radiusScale;
  float angle = seed2 * TAU + phase * TAU * 2.0 + (1.0 - radiusScale) * 1.6;
  float y = 1.45 + sin(phase * TAU * 3.0 + seed * TAU) * 0.28 * radiusScale + (seed2 - 0.5) * 0.5;
  vec3 center = vec3(cos(angle) * r, y, sin(angle) * r * 0.82);
  vNormal = normal;
  gl_Position = projectionMatrix * viewMatrix * vec4(center + position, 1.0);
}

//== fragment ==
varying vec3 vNormal;
varying float vSeed;
void main() {
  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float ndl = max(dot(normalize(vNormal), L), 0.0);
  vec3 base = mix(vec3(0.25, 0.85, 0.95), vec3(1.0, 0.60, 0.25), vSeed);
  gl_FragColor = vec4(base * (0.35 + 0.80 * ndl), 1.0);
}
