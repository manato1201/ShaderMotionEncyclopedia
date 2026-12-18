// 経路スプライン(Catmull-Rom)(GLSL)
// 芯の計算: 通過点と前後の点から決まる接線でCatmull-Rom補間し、曲線までの距離で描く。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「通過点をすべて通る滑らかな曲線になる」、on = 0 が「点を直線で結ぶ折れ線になる」。
// 近似の明記: 曲線までの距離は40点の標本で近似する。補間式そのものは一様Catmull-Romの標準形。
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
uniform float uLoop;         // ループ秒数(6) // @default 6
uniform float uOn;           // 1 = 通過点をすべて通る滑らかな曲線になる / 0 = 点を直線で結ぶ折れ線になる // @default 1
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
vec2 ctrl(int i) {
  if (i <= 0) return vec2(-0.78, -0.28);
  if (i == 1) return vec2(-0.42, 0.24);
  if (i == 2) return vec2(0.02, -0.18);
  if (i == 3) return vec2(0.44, 0.30);
  return vec2(0.80, -0.05);
}
vec2 splinePoint(float t) {
  float seg = clamp(t, 0.0, 0.9999) * 4.0;
  int i = int(floor(seg));
  float u = fract(seg);
  vec2 p0 = ctrl(i > 0 ? i - 1 : 0);
  vec2 p1 = ctrl(i);
  vec2 p2 = ctrl(i + 1);
  vec2 p3 = ctrl(i + 2 < 4 ? i + 2 : 4);
  float u2 = u * u;
  float u3 = u2 * u;
  return 0.5 * ((2.0 * p1) + (-p0 + p2) * u
    + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * u2
    + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * u3);
}
vec2 linePoint(float t) {
  float seg = clamp(t, 0.0, 0.9999) * 4.0;
  int i = int(floor(seg));
  return mix(ctrl(i), ctrl(i + 1), fract(seg));
}
vec3 shade(vec2 uv, float ph, float on) {
  vec2 p = (uv - 0.5) * vec2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float dCurve = 10.0;
    float dLine = 10.0;
    for (int i = 0; i < 40; i++) {
      float t = float(i) / 39.0;
      vec2 q = splinePoint(t);
      dCurve = min(dCurve, length(p - q));
    }
    for (int i = 0; i < 4; i++) {
      dLine = min(dLine, segd(p, ctrl(i), ctrl(i + 1)));
    }
    float d = mix(dLine, dCurve, on);
    vec3 col = mix(vec3(0.10, 0.16, 0.12), vec3(0.35, 0.48, 0.36), uv.y);
    col = mix(col, vec3(0.98, 0.80, 0.35), smoothstep(0.016, 0.008, d));
    float u = fract(ph);
    vec2 head = mix(linePoint(u), splinePoint(u), on);
    col += vec3(1.0, 0.55, 0.25) * exp(-length(p - head) * 18.0);
    for (int i = 0; i < 5; i++) {
      col = mix(col, vec3(0.95, 0.95, 0.92), smoothstep(0.030, 0.024, length(p - ctrl(i))));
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
