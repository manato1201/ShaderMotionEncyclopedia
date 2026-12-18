// 衝突の跳ね返り(インパルス)(GLSL)
// 芯の計算: 接触の瞬間に法線方向の相対速度からインパルスを求め、速度だけを書き換える。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「当たった瞬間に速度が入れ替わりめり込まない」、on = 0 が「めり込みながら押し合う解き方になる」。
// 近似の明記: 等質量2球の1次元衝突に限る最小形。インパルス j=-(1+e)(v1-v2)/2 で速度を更新する式はそのまま使う。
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
uniform float uLoop;         // ループ秒数(4) // @default 4
uniform float uOn;           // 1 = 当たった瞬間に速度が入れ替わりめり込まない / 0 = めり込みながら押し合う解き方になる // @default 1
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
    float e = 0.92;
    float t = fract(ph);
    float x1 = 0.0;
    float x2 = 0.0;
    float v1 = 1.15;
    float v2 = -0.55;
    float start1 = -0.62;
    float start2 = 0.42;
    float contactT = ((start2 - start1) - 0.24) / (v1 - v2);
    if (t < contactT) {
      x1 = start1 + v1 * t;
      x2 = start2 + v2 * t;
    } else {
      float cx1 = start1 + v1 * contactT;
      float cx2 = start2 + v2 * contactT;
      float j = -(1.0 + e) * (v1 - v2) * 0.5;
      float nv1 = v1 + j;
      float nv2 = v2 - j;
      x1 = cx1 + nv1 * (t - contactT);
      x2 = cx2 + nv2 * (t - contactT);
    }
    float spring1 = start1 + v1 * t + 0.30 * smoothstep(contactT, contactT + 0.25, t);
    float spring2 = start2 + v2 * t - 0.18 * smoothstep(contactT, contactT + 0.25, t);
    x1 = mix(spring1, x1, on);
    x2 = mix(spring2, x2, on);
    vec3 col = mix(vec3(0.10, 0.28, 0.20), vec3(0.16, 0.42, 0.30), uv.y);
    col = mix(col, vec3(0.95, 0.90, 0.82), smoothstep(0.12, 0.11, length(p - vec2(x1, 0.0))));
    col = mix(col, vec3(0.85, 0.25, 0.22), smoothstep(0.12, 0.11, length(p - vec2(x2, 0.0))));
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
