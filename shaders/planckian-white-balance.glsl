// 色温度とホワイトバランス補正(GLSL)
// 芯の計算: 照明の色温度から光源色を求め、その逆数ゲインで白の基準を移して色被りを打ち消す。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「照明が変わっても白いマグが白に戻る」、on = 0 が「光源の色がそのまま被る」。
// 近似の明記: 色温度から光源色への変換は経験的近似式。補正はチャンネルごとのゲイン(フォン・クリース型)の最小形。
// ph はループ内の位置(0..1)。時間の係数は整数周期か往復(tri)なので、ループの頭と尻で絵が一致する。
// Three.js の ShaderMaterial 用。position・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。

//== vertex ==
varying vec2 vUv;
varying float vDepth;

void main() {
  vUv = uv;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime;         // 秒
uniform float uLoop;         // ループ秒数(10)
uniform float uOn;           // 1 = 照明が変わっても白いマグが白に戻る / 0 = 光源の色がそのまま被る
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec2 vUv;
varying float vDepth;

const float TAU = 6.28318530718;
float hash21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * vnoise(p); p = p * 2.03 + vec2(17.3, 9.1); a *= 0.5; }
  return v;
}
float segd(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
  return length(pa - ba * h);
}
vec3 clamp3(vec3 c) {
  return vec3(clamp(c.x, 0.0, 1.0), clamp(c.y, 0.0, 1.0), clamp(c.z, 0.0, 1.0));
}
vec3 kelvinColor(float temp) {
  float t = temp / 100.0;
  float r = t <= 66.0 ? 1.0 : clamp(1.2929 * pow(t - 60.0, -0.1332), 0.0, 1.0);
  float g = t <= 66.0 ? clamp((0.3901 * log(max(t, 1.0)) - 0.6318), 0.0, 1.0)
                      : clamp(1.1299 * pow(t - 60.0, -0.0755), 0.0, 1.0);
  float b = t >= 66.0 ? 1.0 : (t <= 19.0 ? 0.0 : clamp(0.5432 * log(max(t - 10.0, 1.0)) - 1.1962, 0.0, 1.0));
  return vec3(r, g, b);
}
vec3 shade(vec2 uv, float ph, float on) {
  vec2 p = (uv - 0.5) * vec2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float temp = mix(2700.0, 6500.0, tri);
    vec3 illuminant = kelvinColor(temp);
    vec3 gain = vec3(1.0 / max(illuminant.x, 0.05), 1.0 / max(illuminant.y, 0.05), 1.0 / max(illuminant.z, 0.05));
    gain /= max(gain.x, max(gain.y, gain.z));
    vec3 albedo = vec3(0.92, 0.92, 0.90);
    if (uv.x > 0.36 && uv.x < 0.64 && uv.y > 0.30 && uv.y < 0.72) albedo = vec3(0.75, 0.30, 0.25);
    if (uv.x >= 0.64 && uv.y > 0.30 && uv.y < 0.72) albedo = vec3(0.30, 0.55, 0.35);
    if (uv.y <= 0.30) albedo = vec3(0.45, 0.34, 0.24);
    vec3 lit = albedo * illuminant * 1.25;
    vec3 col = mix(lit, lit * mix(vec3(1.0, 1.0, 1.0), gain, on), 1.0);
    float mug = smoothstep(0.02, -0.02, abs(p.x + 0.48) - 0.13) * step(abs(p.y + 0.02), 0.16);
    col = mix(col, mix(vec3(0.95, 0.95, 0.93) * illuminant * 1.25,
                       vec3(0.95, 0.95, 0.93) * illuminant * gain * 1.25, on), mug);
    return clamp3(col);
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
