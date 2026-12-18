// 電撃アーク(GLSL / インスタンス描画)
// 折れ線の各点に球を置く。gl_InstanceID が折れ点の番号で、形は 1/12 秒ごとの
// コマ番号と点番号のハッシュで決まる。デモ本体は同じ点列を円柱でつなぐ。
// @harness geometry=sphere radius=0.035 instances=25

//== vertex ==
uniform float uTime;    // 秒
uniform float uLoop;    // @default 4
uniform float uOn;      // @default 1
uniform float uCount;   // @default 25
varying vec3 vNormalW;
const float PI = 3.14159265359;

float hash1(float i, float seed) {
  return fract(sin(i * 127.1 + seed * 311.7) * 43758.5453);
}

void main() {
  float i = float(gl_InstanceID);
  float u = i / max(uCount - 1.0, 1.0);
  float step = floor(fract(uTime / uLoop) * uLoop * 12.0);
  vec3 center = mix(vec3(-1.4, 1.55, 0.0), vec3(1.4, 1.55, 0.0), u);
  float env = sin(u * PI);
  float coarse = hash1(floor(u * 4.0) + step * 17.0, 53.0) - 0.5;
  float fine = hash1(i + step * 131.0, 59.0) - 0.5;
  center.y += (coarse * 1.4 + fine * 0.55) * 0.34 * env * uOn;
  center.z += (hash1(i + step * 197.0, 61.0) - 0.5) * 0.34 * 0.8 * env * uOn;
  vNormalW = normal;
  gl_Position = projectionMatrix * viewMatrix * vec4(center + position, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = vec3(0.75, 0.70, 1.0);
  gl_FragColor = vec4(base * (0.6 + 0.9 * ndl), 1.0);
}
