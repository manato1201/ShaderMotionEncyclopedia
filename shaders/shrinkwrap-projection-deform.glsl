// 凹凸に吸着するシート(シュリンクラップ投影)(GLSL)
// チェック柄のシートを地形の高さ+隙間0.045へ投影して吸着させる。offは平らなシートが丘に食い込む。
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
uniform float uLoop; // @default 6
uniform float uOn; // @default 1
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
//== fragment ==
uniform float uTime; // @default 1.0
uniform float uLoop; // @default 6
uniform float uOn; // @default 1
varying vec2 vUv;
float terrain(float x) {
  return 0.34 * exp(-pow(x + 0.42, 2.0) / 0.16) + 0.22 * exp(-pow(x - 0.38, 2.0) / 0.10) + 0.06;
}
vec3 shade(vec2 uv, float ph, float on) {
  vec2 p = (uv - vec2(0.5, 0.30)) * vec2(1.6, 1.0);
  vec3 bg = mix(vec3(0.55, 0.68, 0.82), vec3(0.82, 0.88, 0.94), uv.y);
  float groundH = terrain(p.x);
  vec3 col = mix(bg, vec3(0.38, 0.52, 0.32), smoothstep(0.01, -0.01, p.y - groundH + 0.30));
  float lower = smoothstep(0.08, 0.42, ph) * (1.0 - smoothstep(0.78, 0.98, ph));
  float lift = mix(0.55, 0.0, lower);
  float sheetOn = groundH - 0.30 + 0.045 + lift;
  float sheetOff = 0.16 + lift * 0.55;
  float sheetY = mix(sheetOff, sheetOn, on);
  float sheet = smoothstep(0.035, 0.0, abs(p.y - sheetY)) * smoothstep(0.78, 0.74, abs(p.x));
  float checker = fract(floor((p.x + 0.8) * 9.0) * 0.5 + floor((p.y + 0.3) * 9.0) * 0.5) * 2.0;
  vec3 sheetCol = mix(vec3(0.92, 0.90, 0.86), vec3(0.85, 0.35, 0.30), clamp(checker, 0.0, 1.0));
  return mix(col, sheetCol, sheet);
}
void main() {
  float ph = fract(uTime / uLoop);
  gl_FragColor = vec4(shade(vUv, ph, uOn), 1.0);
}
