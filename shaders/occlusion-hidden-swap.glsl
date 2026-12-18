// 遮蔽の裏で入れ替える出現(GLSL)
// 幅3.6mのバスが主役を完全に隠す瞬間に車とボートを入れ替える。offは見えている場所で替わる。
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
  vec2 p = (uv - vec2(0.5, 0.30)) * vec2(1.6, 1.0);
  vec3 bg = mix(vec3(0.35, 0.48, 0.62), vec3(0.68, 0.78, 0.88), uv.y);
  float road = smoothstep(0.02, 0.0, p.y + 0.06);
  vec3 col = mix(bg, vec3(0.25, 0.26, 0.30), road);
  float tri = ph < 0.5 ? ph * 2.0 : 2.0 - ph * 2.0;
  float busX = mix(-1.9, 1.9, tri);
  float swapAt = mix(0.22, 0.5, on);
  float isBoat = tri > swapAt ? 1.0 : 0.0;
  float carBody = sdBox2(p - vec2(0.0, 0.16), vec2(0.52, 0.14)) - 0.05;
  float carTop = sdBox2(p - vec2(-0.05, 0.36), vec2(0.28, 0.11)) - 0.04;
  float car = min(carBody, carTop);
  float hull = sdBox2(p - vec2(0.0, 0.12), vec2(0.55, 0.12)) - 0.04;
  float sail = sdSeg(p, vec2(0.02, 0.24), vec2(0.02, 0.78)) - 0.02;
  float sailTri = sdSeg(p, vec2(0.05, 0.72), vec2(0.42, 0.28)) - 0.10;
  float boat = min(hull, min(sail, sailTri));
  col = mix(col, vec3(0.78, 0.20, 0.16), smoothstep(0.008, -0.008, car) * (1.0 - isBoat));
  col = mix(col, vec3(0.18, 0.44, 0.68), smoothstep(0.008, -0.008, boat) * isBoat);
  float bus = sdBox2(p - vec2(busX, 0.34), vec2(0.90, 0.38)) - 0.04;
  col = mix(col, vec3(0.92, 0.63, 0.22), smoothstep(0.008, -0.008, bus));
  float windows = sdBox2(p - vec2(busX, 0.52), vec2(0.84, 0.13));
  col = mix(col, vec3(0.75, 0.88, 0.95), smoothstep(0.006, -0.006, windows));
  return col;
}
void main() {
  float ph = fract(uTime / uLoop);
  gl_FragColor = vec4(shade(vUv, ph, uOn), 1.0);
}
