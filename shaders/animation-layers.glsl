// アニメーションレイヤー(GLSL / インスタンス描画)
// 関節 12 個の位置を頂点シェーダーで求める。歩行の角度と手振りの角度を
// 上半身レイヤーの重みで混ぜる計算は Three.js 版と同じ。
// @harness geometry=sphere radius=0.05 instances=12

//== vertex ==
uniform float uTime;    // 秒
uniform float uLoop;    // @default 6
uniform float uOn;      // @default 1
varying vec3 vNormalW;
varying float vWeight;
const float TAU = 6.28318530718;

float layerWeight(float lt, float on) {
  return on * smoothstep(0.8, 1.6, lt) * (1.0 - smoothstep(4.4, 5.2, lt));
}

void main() {
  float i = float(gl_InstanceID);
  float lt = fract(uTime / uLoop) * uLoop;
  float w = layerWeight(lt, uOn);
  float a = fract(uTime / uLoop) * TAU * 6.0;          // 歩行 6 周期
  float sL = sin(a);
  float sR = sin(a + 3.14159265);
  // 関節の配置: 0 骨盤 / 1 胸 / 2 頭 / 3,4,5 左腕 / 6,7,8 右腕 / 9,10 左脚 / 11 右脚
  vec3 center = vec3(0.0, 1.0, 0.0);
  float wave = sin(fract(uTime / uLoop) * TAU * 12.0);
  if (i < 0.5) center = vec3(0.0, 0.98 + abs(cos(a)) * 0.045, 0.0);
  else if (i < 1.5) center = vec3(0.0, 1.38, 0.0);
  else if (i < 2.5) center = vec3(w * 0.08, 1.72, 0.0);
  else if (i < 3.5) center = vec3(-0.3, 1.48, 0.0);
  else if (i < 4.5) center = vec3(-0.32, 1.16, -0.55 * sR * (1.0 - w * 0.4) * 0.32);
  else if (i < 5.5) center = vec3(-0.34, 0.88, -0.55 * sR * (1.0 - w * 0.4) * 0.6);
  else if (i < 6.5) center = vec3(0.3, 1.48, 0.0);
  else if (i < 7.5) center = mix(vec3(0.32, 1.16, -0.55 * sL * 0.32), vec3(0.52, 1.78, 0.0), w);
  else if (i < 8.5) center = mix(vec3(0.34, 0.88, -0.55 * sL * 0.6),
                                 vec3(0.52 + wave * 0.16, 2.06, 0.0), w);
  else if (i < 9.5) center = vec3(-0.14, 0.52, -0.58 * sL * 0.45);
  else if (i < 10.5) center = vec3(-0.14, 0.06, -0.58 * sL * 0.85);
  else center = vec3(0.14, 0.06, -0.58 * sR * 0.85);
  vWeight = w;
  vNormalW = normal;
  gl_Position = projectionMatrix * viewMatrix * vec4(center + position, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vWeight;
void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = mix(vec3(0.45, 0.65, 0.85), vec3(1.0, 0.72, 0.4), vWeight);
  gl_FragColor = vec4(base * (0.35 + 0.85 * ndl), 1.0);
}
