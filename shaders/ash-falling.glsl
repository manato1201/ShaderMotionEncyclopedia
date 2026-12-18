// 降る灰(GLSL / インスタンス描画)
// 灰の落下と横揺れを頂点シェーダーで再現する。gl_InstanceID から灰の種を作り、
// 落下回数は整数(1 ループで 1 回か 2 回)なので頭と尻で位置が一致する。
// @harness geometry=sphere radius=0.03 instances=220

//== vertex ==
uniform float uTime;    // 秒
uniform float uLoop;    // @default 8
uniform float uOn;      // @default 1
varying vec3 vNormalW;
const float TAU = 6.28318530718;

float hash1(float i, float seed) {
  return fract(sin(i * 127.1 + seed * 311.7) * 43758.5453);
}

void main() {
  float i = float(gl_InstanceID);
  float ph = fract(uTime / uLoop);
  float falls = hash1(i, 109.0) > 0.5 ? 2.0 : 1.0;
  float fall = fract(hash1(i, 107.0) + ph * falls);
  float sway = hash1(i, 127.0) * TAU;
  vec3 center = vec3(
    -3.2 + hash1(i, 101.0) * 6.4 + sin(ph * TAU * 2.0 + sway) * 0.18 + fall * 0.35,
    3.4 * (1.0 - fall) + 0.03,
    -2.4 + hash1(i, 103.0) * 3.6 + cos(ph * TAU * 3.0 + sway) * 0.1);
  center = mix(vec3(0.0, -1.0, 0.0), center, uOn);
  vNormalW = normal;
  gl_Position = projectionMatrix * viewMatrix * vec4(center + position, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
void main() {
  vec3 L = normalize(vec3(-0.6, 0.6, 0.4));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = vec3(0.62, 0.60, 0.57);
  gl_FragColor = vec4(base * (0.3 + 0.8 * ndl), 1.0);
}
