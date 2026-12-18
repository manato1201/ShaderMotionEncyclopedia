// 継ぎ目のない質感生成(イメージキルティング)(GLSL)
// 石の断片5x3枚を並べ、継ぎ目を誤差の小さい波打つ経路へ寄せる近似。offは同じ模様の繰り返し。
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
uniform float uLoop; // @default 4
uniform float uOn; // @default 1
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
//== fragment ==
uniform float uTime; // @default 1.0
uniform float uLoop; // @default 4
uniform float uOn; // @default 1
varying vec2 vUv;
vec3 stone(vec2 q, float seed) {
  float n = fbm2(q * 5.0 + seed * 17.0);
  float cell = voroEdge(q * 3.0 + seed * 9.0);
  vec3 col = mix(vec3(0.42, 0.39, 0.35), vec3(0.68, 0.63, 0.55), n);
  return col * (0.55 + 0.45 * smoothstep(0.0, 0.16, cell));
}
vec3 shade(vec2 uv, float ph, float on) {
  vec2 grid = vec2(5.0, 3.0);
  vec2 cellUv = uv * grid;
  vec2 cellId = floor(cellUv);
  vec2 local = fract(cellUv);
  float wobble = (noise2(vec2(cellId.y * 3.0, uv.y * 9.0)) - 0.5) * 0.35;
  float seamShift = wobble * smoothstep(0.5, 0.0, abs(local.x - 0.5)) * on;
  vec2 q = local + vec2(seamShift, sin(ph * TAU) * 0.01);
  float seed = mix(0.0, hash21(cellId) * 8.0, on);
  vec3 col = stone(q, seed);
  float seam = smoothstep(0.012, 0.0, min(min(local.x, 1.0 - local.x), min(local.y, 1.0 - local.y)));
  return col * (1.0 - seam * mix(0.45, 0.12, on));
}
void main() {
  float ph = fract(uTime / uLoop);
  gl_FragColor = vec4(shade(vUv, ph, uOn), 1.0);
}
