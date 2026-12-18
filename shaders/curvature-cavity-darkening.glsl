// 窪みに汚れが溜まる質感(曲率マスク)(GLSL)
// 溝14本の石柱の断面から曲率(窪みか稜線か)を求め、窪みに汚れ、稜線に擦れの明るさを付ける。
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
uniform float uLoop; // @default 10
uniform float uOn; // @default 1
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
//== fragment ==
uniform float uTime; // @default 1.0
uniform float uLoop; // @default 10
uniform float uOn; // @default 1
varying vec2 vUv;
vec3 shade(vec2 uv, float ph, float on) {
  float rot = sin(ph * TAU) * 0.35;
  float x = (uv.x - 0.5) * 2.0;
  float cyl = sqrt(max(1.0 - x * x, 0.0));
  float flutePhase = (x * 0.5 + 0.5 + rot * 0.08) * 14.0 * 3.14159;
  float flute = cos(flutePhase);
  float cavity = clamp(-flute, 0.0, 1.0);
  float ridge = clamp(flute, 0.0, 1.0);
  vec3 stone = vec3(0.62, 0.60, 0.56) * (0.45 + 0.55 * cyl);
  stone *= 0.92 + 0.08 * noise2(uv * vec2(40.0, 18.0));
  vec3 dirty = mix(stone, vec3(0.32, 0.24, 0.16), cavity * 0.75);
  dirty = mix(dirty, vec3(0.88, 0.86, 0.80), ridge * 0.45);
  vec3 col = mix(stone, dirty, on);
  float inside = smoothstep(1.0, 0.98, abs(x)) * smoothstep(0.04, 0.08, uv.y) * smoothstep(0.98, 0.94, uv.y);
  vec3 bg = mix(vec3(0.20, 0.22, 0.26), vec3(0.38, 0.42, 0.48), uv.y);
  return mix(bg, col, inside);
}
void main() {
  float ph = fract(uTime / uLoop);
  gl_FragColor = vec4(shade(vUv, ph, uOn), 1.0);
}
