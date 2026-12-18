// 色収差(画面端で色が離れる)(GLSL)
// 芯の計算: 倍率が波長で違うため、赤と青の像を中心から放射方向へずらして標本する。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「四隅の輪郭に色の縁が出て中心はそのままになる」、on = 0 が「色が重なって白く見える」。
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
uniform float uOn;           // 1 = 四隅の輪郭に色の縁が出て中心はそのままになる / 0 = 色が重なって白く見える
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
float scenePattern(vec2 q) {
  vec2 p = (q - 0.5) * vec2(1.78, 1.0);
  float v = 0.0;
  v = max(v, smoothstep(0.02, -0.02, length(p - vec2(-0.45, 0.12)) - 0.20));
  v = max(v, smoothstep(0.02, -0.02, abs(p.x - 0.35) - 0.07) * step(abs(p.y), 0.34));
  v = max(v, smoothstep(0.02, -0.02, abs(p.y + 0.28) - 0.035));
  v = max(v, step(0.5, fract(p.x * 7.0)) * step(0.72, q.y) * 0.7);
  return v;
}
vec3 shade(vec2 uv, float ph, float on) {
  vec2 p = (uv - 0.5) * vec2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float amt = (0.045 + 0.045 * tri) * on;
    vec2 dir = uv - 0.5;
    float r = scenePattern(uv + dir * amt);
    float g = scenePattern(uv);
    float b = scenePattern(uv - dir * amt);
    vec3 col = vec3(r, g, b);
    col = mix(vec3(0.10, 0.12, 0.18), vec3(0.92, 0.90, 0.86), col);
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
