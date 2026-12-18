// 溶け合うメタボール(滑らかな和 smin)(GLSL)
// 芯の計算: 距離場の和を多項式sminで滑らかにし、接続部に橋の膨らみを作る。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「触れる前から橋が架かり溶け合う」、on = 0 が「鋭い継ぎ目で合体する」。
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
uniform float uLoop;         // ループ秒数(6)
uniform float uOn;           // 1 = 触れる前から橋が架かり溶け合う / 0 = 鋭い継ぎ目で合体する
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
vec3 shade(vec2 uv, float ph, float on) {
  vec2 p = (uv - 0.5) * vec2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float sep = mix(0.52, 0.30, tri);
    float d1 = length(p - vec2(-sep, 0.05 * sin(ph * TAU))) - 0.24;
    float d2 = length(p - vec2(sep, -0.05 * sin(ph * TAU))) - 0.20;
    float k = 0.35;
    float h = clamp(0.5 + 0.5 * (d2 - d1) / k, 0.0, 1.0);
    float sminD = mix(d2, d1, h) - k * h * (1.0 - h);
    float d = mix(min(d1, d2), sminD, on);
    vec3 col = mix(vec3(0.08, 0.09, 0.13), vec3(0.16, 0.18, 0.24), uv.y);
    float iso = smoothstep(0.46, 0.5, abs(fract(d * 14.0) - 0.5));
    col += vec3(0.25, 0.35, 0.50) * iso * step(0.0, d) * 0.5;
    float body = smoothstep(0.008, -0.008, d);
    float shade = clamp(0.55 - d * 1.6, 0.15, 1.1);
    col = mix(col, vec3(0.72, 0.76, 0.82) * shade, body);
    col = mix(col, vec3(0.95, 0.85, 0.55), smoothstep(0.006, 0.002, abs(d)));
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
