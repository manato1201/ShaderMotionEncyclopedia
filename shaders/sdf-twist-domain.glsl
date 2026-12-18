// ねじれた塔(ドメインのねじり)(GLSL)
// 高さごとに座標を回すドメインのねじりで、26階の塔を最大165°まで螺旋にねじる。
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
  vec3 bg = mix(vec3(0.30, 0.42, 0.60), vec3(0.72, 0.80, 0.90), uv.y);
  float amount = (0.5 - 0.5 * cos(ph * TAU)) * on;
  float h = clamp((uv.y - 0.06) / 0.88, 0.0, 1.0);
  float twist = amount * h * 165.0 * 0.0174533;
  float halfW = 0.16 * (0.55 + 0.45 * abs(cos(twist)));
  float x = uv.x - 0.5 - sin(twist) * 0.05;
  float inside = smoothstep(halfW, halfW - 0.008, abs(x)) * smoothstep(0.06, 0.08, uv.y) * smoothstep(0.96, 0.94, uv.y);
  float floorLine = smoothstep(0.10, 0.0, abs(fract(h * 26.0) - 0.5) - 0.42);
  float windowPhase = fract((x / max(halfW, 0.01)) * 0.5 + 0.5 + sin(twist) * 0.5);
  float windows = smoothstep(0.28, 0.34, windowPhase) * smoothstep(0.72, 0.66, windowPhase);
  vec3 tower = mix(vec3(0.42, 0.48, 0.56), vec3(0.62, 0.68, 0.74), h);
  tower = mix(tower, vec3(0.95, 0.85, 0.55), windows * 0.55);
  tower *= 1.0 - floorLine * 0.35;
  return mix(bg, tower, inside);
}
void main() {
  float ph = fract(uTime / uLoop);
  gl_FragColor = vec4(shade(vUv, ph, uOn), 1.0);
}
