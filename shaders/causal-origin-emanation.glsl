// タップ起点の波紋(GLSL)
// 芯の計算: 起点からの距離を伝播速度で割った遅延で、各要素の反応開始をずらす。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「触れた場所から近い順に反応が広がる」、on = 0 が「起点と無関係に全要素が一斉に反応する」。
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
uniform float uLoop;         // ループ秒数(5) // @default 5
uniform float uOn;           // 1 = 触れた場所から近い順に反応が広がる / 0 = 起点と無関係に全要素が一斉に反応する // @default 1
uniform vec3 uLightDir; // @default -0.4,0.75,0.5
uniform vec3 uLightColor; // @default 1,1,1
uniform vec3 uSkyColor; // @default 0.2,0.25,0.3
uniform vec3 uGroundColor; // @default 0.02,0.02,0.02
uniform vec3 uFogColor; // @default 0.01,0.01,0.012
uniform float uFogNear; // @default 9
uniform float uFogFar; // @default 30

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
    vec2 grid = vec2(13.0, 8.0);
    vec2 cell = floor(vec2(uv.x, uv.y) * grid);
    vec2 center = (cell + 0.5) / grid;
    vec2 origin = vec2(0.30 + 0.40 * step(0.5, ph), 0.55);
    float dist = length((center - origin) * vec2(1.78, 1.0));
    float localPh = fract(ph * 2.0);
    float delay = dist * 0.85 * on;
    float react = exp(-pow((localPh - delay) * 5.0, 2.0));
    vec2 local = (fract(vec2(uv.x, uv.y) * grid) - 0.5) * vec2(1.78, 1.0) * 2.0 / grid.y;
    float radius = 0.16 + 0.30 * react;
    float dotMask = smoothstep(radius, radius - 0.05, length(local));
    vec3 col = vec3(0.07, 0.09, 0.13);
    col = mix(col, mix(vec3(0.35, 0.45, 0.60), vec3(1.0, 0.72, 0.30), react), dotMask);
    float ring = exp(-abs(dist - localPh / 0.85) * 22.0) * on;
    col += vec3(0.4, 0.7, 1.0) * ring * 0.5;
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
