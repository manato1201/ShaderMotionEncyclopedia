// ゴッドレイ(木漏れ日の光の筋)(GLSL)
// 芯の計算: 太陽方向へ画面空間で放射状に標本を集め、遮蔽物で途切れる光の筋を作る。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「木々の隙間を通った光だけが筋になって届く」、on = 0 が「遮蔽なしの均一なグローになる」。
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
uniform float uLoop;         // ループ秒数(8)
uniform float uOn;           // 1 = 木々の隙間を通った光だけが筋になって届く / 0 = 遮蔽なしの均一なグローになる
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
float occlusion(vec2 q) {
  float m = 0.0;
  m = max(m, smoothstep(0.05, 0.03, abs(q.x + 0.12 + 0.05 * sin(q.y * 5.0)) - 0.035));
  m = max(m, smoothstep(0.05, 0.03, abs(q.x - 0.28 + 0.04 * sin(q.y * 4.0 + 2.0)) - 0.045));
  m = max(m, smoothstep(0.05, 0.03, abs(q.x - 0.62) - 0.03));
  m = max(m, smoothstep(0.10, 0.04, length(q - vec2(0.05, 0.38)) - 0.16));
  m = max(m, smoothstep(0.10, 0.04, length(q - vec2(-0.75, 0.30)) - 0.20));
  return m;
}
vec3 shade(vec2 uv, float ph, float on) {
  vec2 p = (uv - 0.5) * vec2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    vec2 sun = vec2(-0.45, 0.34);
    float acc = 0.0;
    float decay = 1.0;
    for (int i = 1; i <= 24; i++) {
      float t = float(i) / 24.0;
      vec2 q = mix(p, sun, t * 0.92);
      float occ = occlusion(q);
      acc += (1.0 - occ * on) * decay;
      decay *= 0.94;
    }
    acc /= 24.0;
    vec3 col = mix(vec3(0.05, 0.09, 0.07), vec3(0.16, 0.24, 0.18), uv.y);
    float shafts = pow(acc, 2.6) * exp(-length(p - sun) * 1.1);
    col += vec3(1.0, 0.86, 0.55) * shafts * 1.6;
    col += vec3(1.0, 0.92, 0.70) * exp(-length(p - sun) * 9.0) * 1.4;
    float trees = occlusion(p);
    col = mix(col, vec3(0.04, 0.07, 0.05), trees * 0.92);
    float dust = step(0.985, hash21(floor(p * 90.0) + floor(ph * 8.0)));
    col += vec3(1.0, 0.9, 0.6) * dust * shafts * 2.0;
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
