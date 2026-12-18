// スローモーション(水滴の跳ね返り)(GLSL)
// 実時間約0.12秒の水滴の跳ね返りを約1/20の時間倍率で引き伸ばし、水柱が最大0.85mまで育つ途中を見せる。
// 板の uv に対する最小再現で、デモの場面そのものではない。uOn = 0 が比較の off。
// 時間は位相 ph = fract(uTime / uLoop) で進み、ループの頭と尻で絵が一致する。
//== common ==

const float TAU = 6.28318530718;
float hash21(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float noise2(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y); }
float fbm2(vec2 p) { float v = 0.0; float a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise2(p); p = p * 2.03 + vec2(17.3, 9.1); a *= 0.5; } return v; }
float voroEdge(vec2 p) { vec2 ip = floor(p); vec2 fp = fract(p); float f1 = 8.0; float f2 = 8.0;
  for (int j = -1; j <= 1; j++) { for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j));
    vec2 o = vec2(hash21(ip + g), hash21(ip + g + vec2(19.19, 7.7))); vec2 r = g + o - fp; float d = dot(r, r);
    if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) { f2 = d; } } }
  return sqrt(f2) - sqrt(f1); }
float sdSeg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a; vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0); return length(pa - ba * h); }
float sdBox2(vec2 p, vec2 b) { vec2 d = abs(p) - b; return length(max(d, vec2(0.0, 0.0))) + min(max(d.x, d.y), 0.0); }

//== vertex ==
uniform float uTime; // @default 1.0
uniform float uLoop; // @default 5
uniform float uOn; // @default 1
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
//== fragment ==
uniform float uTime; // @default 1.0
uniform float uLoop; // @default 5
uniform float uOn; // @default 1
varying vec2 vUv;
vec3 shade(vec2 uv, float ph, float on) {
  vec2 p = (uv - vec2(0.5, 0.30)) * vec2(1.6, 1.0);
  vec3 bg = mix(vec3(0.08, 0.16, 0.26), vec3(0.22, 0.38, 0.55), uv.y);
  float slowU = fract(ph * 1.0);
  float fastU = fract(ph * 20.0);
  float u = mix(fastU, slowU, on);
  float surface = smoothstep(0.01, -0.01, p.y);
  vec3 col = mix(bg, vec3(0.15, 0.42, 0.62), surface);
  float crown = smoothstep(0.05, 0.35, u) * (1.0 - smoothstep(0.55, 0.85, u));
  float crownR = 0.12 + crown * 0.38;
  float crownArc = smoothstep(0.035, 0.0, abs(length(p * vec2(1.0, 1.8)) - crownR)) * smoothstep(-0.02, 0.05, p.y);
  float columnH = (0.12 + smoothstep(0.45, 0.95, u) * 0.73) * 0.62;
  float column = sdSeg(p, vec2(0.0, 0.0), vec2(0.0, columnH)) - 0.035;
  float dropY = mix(0.72, 0.05, clamp(u / 0.18, 0.0, 1.0)) + smoothstep(0.80, 1.0, u) * 0.55;
  float drop = length(p - vec2(0.0, dropY)) - 0.055;
  float water = max(crownArc * crown, smoothstep(0.008, -0.008, min(column, drop)));
  return mix(col, vec3(0.65, 0.85, 0.98), clamp(water, 0.0, 1.0));
}
void main() {
  float ph = fract(uTime / uLoop);
  gl_FragColor = vec4(shade(vUv, ph, uOn), 1.0);
}
