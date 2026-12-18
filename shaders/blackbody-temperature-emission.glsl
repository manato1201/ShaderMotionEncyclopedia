// 熱した金属の温度色(黒体放射)(GLSL)
// 芯の計算: 温度から黒体放射の色(プランク軌跡の近似)と T^4 に比例する明るさを決める。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「温度だけで色と明るさが決まり、白熱から赤熱へ移る」、on = 0 が「温度によらず一定の橙色に光る」。
// 近似の明記: プランク分布の積分ではなく、色温度からRGBへの経験的近似式を使う。明るさはシュテファン・ボルツマンの T^4 比例だけを取り出す。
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
uniform float uLoop;         // ループ秒数(4)
uniform float uOn;           // 1 = 温度だけで色と明るさが決まり、白熱から赤熱へ移る / 0 = 温度によらず一定の橙色に光る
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
    float temp = mix(900.0, 3200.0, clamp(uv.x * 0.75 + tri * 0.45 - 0.1, 0.0, 1.0));
    vec3 bb = kelvinColor(temp);
    float intensity = pow(temp / 3200.0, 4.0);
    float bar = smoothstep(0.02, -0.02, abs(p.y) - 0.13);
    vec3 col = vec3(0.03, 0.03, 0.04) + vec3(0.05, 0.04, 0.04) * uv.y;
    vec3 emit = mix(vec3(0.85, 0.42, 0.12) * 0.55, bb * (0.06 + intensity * 1.5), on);
    col = mix(col, emit, bar);
    col += emit * exp(-abs(p.y) * 5.0) * 0.35;
    return clamp3(col);
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
