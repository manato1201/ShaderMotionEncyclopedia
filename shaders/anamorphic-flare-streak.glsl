// アナモルフィックフレアの横筋(GLSL)
// 芯の計算: 強い光点から水平方向へだけ長く伸びる筋を、横に緩く縦に鋭い指数減衰で作る。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「街灯から青い横筋が画面を横切る」、on = 0 が「丸いグローだけになる」。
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
uniform float uOn;           // 1 = 街灯から青い横筋が画面を横切る / 0 = 丸いグローだけになる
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
    vec3 col = mix(vec3(0.015, 0.02, 0.045), vec3(0.05, 0.06, 0.10), uv.y);
    col += vec3(0.10, 0.09, 0.08) * step(uv.y, 0.30);
    float flicker = 0.85 + 0.15 * sin(ph * TAU * 2.0);
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      vec2 c = vec2(-0.55 + fi * 0.52, 0.10 - fi * 0.13 + 0.03 * sin(ph * TAU + fi * 2.1));
      vec2 d = p - c;
      float core = exp(-length(d) * 16.0);
      float streak = exp(-abs(d.y) * 90.0) * exp(-abs(d.x) * 1.35);
      float streak2 = exp(-abs(d.y) * 26.0) * exp(-abs(d.x) * 2.6);
      col += vec3(1.0, 0.82, 0.55) * core * 1.6 * flicker;
      col += vec3(0.35, 0.62, 1.0) * (streak * 1.5 + streak2 * 0.35) * flicker * on;
    }
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
