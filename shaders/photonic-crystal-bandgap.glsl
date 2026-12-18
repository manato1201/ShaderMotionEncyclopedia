// 構造色(角度で色が変わる蝶の羽)(GLSL)
// 薄膜干渉の位相2nd·cosθ/λから色を作り、羽ばたきで入射角が変わると色相が移る。offは色素の一定色。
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
vec3 spectrum(float x) {
  vec3 c = mix(vec3(0.45, 0.20, 0.85), vec3(0.15, 0.45, 0.95), smoothstep(0.0, 0.35, x));
  c = mix(c, vec3(0.15, 0.85, 0.55), smoothstep(0.35, 0.65, x));
  c = mix(c, vec3(0.98, 0.80, 0.25), smoothstep(0.65, 1.0, x));
  return c;
}
vec3 shade(vec2 uv, float ph, float on) {
  vec2 p = (uv - 0.5) * vec2(1.6, 1.0);
  vec3 bg = mix(vec3(0.10, 0.16, 0.14), vec3(0.24, 0.36, 0.28), uv.y);
  float flap = sin(ph * TAU * 2.0);
  float wingSpread = 0.72 + 0.28 * flap;
  vec2 q = vec2(abs(p.x) / wingSpread, p.y);
  float wing = length((q - vec2(0.34, 0.10)) * vec2(1.0, 1.45)) - 0.34;
  float wing2 = length((q - vec2(0.30, -0.28)) * vec2(1.0, 1.35)) - 0.27;
  float d = min(wing, wing2);
  float thickness = mix(220.0, 520.0, clamp(q.x * 1.4, 0.0, 1.0));
  float cosTheta = clamp(0.55 + 0.45 * flap, 0.05, 1.0);
  float phase = fract(2.0 * 1.6 * thickness * cosTheta / 550.0);
  vec3 structural = spectrum(phase) * (0.75 + 0.25 * noise2(uv * 30.0));
  vec3 pigment = vec3(0.30, 0.35, 0.85);
  vec3 wingCol = mix(pigment, structural, on);
  vec3 col = mix(bg, wingCol, smoothstep(0.01, -0.01, d));
  float body = sdSeg(p, vec2(0.0, -0.42), vec2(0.0, 0.34)) - 0.045;
  return mix(col, vec3(0.12, 0.10, 0.12), smoothstep(0.006, -0.006, body));
}
void main() {
  float ph = fract(uTime / uLoop);
  gl_FragColor = vec4(shade(vUv, ph, uOn), 1.0);
}
