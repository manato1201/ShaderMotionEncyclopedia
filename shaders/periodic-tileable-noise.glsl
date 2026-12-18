// 継ぎ目のないタイル模様(周期ノイズ)(GLSL)
// 芯の計算: 格子座標を周期で折り返してハッシュを引く周期ノイズで、継ぎ目のない繰り返しを作る。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「並べても継ぎ目が見えず模様が流れる」、on = 0 が「周期をそろえないため境界に継ぎ目が出る」。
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
uniform float uOn;           // 1 = 並べても継ぎ目が見えず模様が流れる / 0 = 周期をそろえないため境界に継ぎ目が出る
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
vec2 mod2(vec2 a, float m) { return a - floor(a / m) * m; }
float periodicNoise(vec2 q, float period) {
  vec2 i = floor(q);
  vec2 f = fract(q);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(mod2(i, period));
  float b = hash21(mod2(i + vec2(1.0, 0.0), period));
  float c = hash21(mod2(i + vec2(0.0, 1.0), period));
  float d = hash21(mod2(i + vec2(1.0, 1.0), period));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
vec3 shade(vec2 uv, float ph, float on) {
  vec2 p = (uv - 0.5) * vec2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    vec2 tile = vec2(uv.x * 3.0, uv.y * 2.0);
    vec2 q = tile * 4.0 + vec2(ph * 4.0, 0.0);
    float v = mix(vnoise(q), periodicNoise(q, 4.0), on);
    v = 0.65 * v + 0.35 * mix(vnoise(q * 2.0), periodicNoise(q * 2.0, 8.0), on);
    vec3 col = mix(vec3(0.36, 0.34, 0.32), vec3(0.72, 0.69, 0.64), v);
    vec2 f = abs(fract(tile) - 0.5);
    col = mix(col, vec3(0.90, 0.75, 0.40), smoothstep(0.485, 0.5, max(f.x, f.y)) * 0.5);
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
