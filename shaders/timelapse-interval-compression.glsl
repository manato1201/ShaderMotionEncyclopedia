// タイムラプス(1日を8秒に圧縮)(GLSL)
// 撮影間隔30秒・圧縮率10800倍で、太陽・空の色・窓の灯り・時計の針が1日分進む。offは実時間。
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
uniform float uLoop; // @default 8
uniform float uOn; // @default 1
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
//== fragment ==
uniform float uTime; // @default 1.0
uniform float uLoop; // @default 8
uniform float uOn; // @default 1
varying vec2 vUv;
vec3 shade(vec2 uv, float ph, float on) {
  float day = mix(ph * 8.0 / 86400.0, ph, on);
  float sunAng = (day - 0.25) * TAU;
  vec2 sunPos = vec2(0.5 + cos(sunAng) * 0.38, 0.45 + sin(sunAng) * 0.42);
  float daylight = clamp(sin(sunAng) * 1.6 + 0.25, 0.0, 1.0);
  vec3 skyNight = mix(vec3(0.03, 0.05, 0.12), vec3(0.10, 0.14, 0.28), uv.y);
  vec3 skyDay = mix(vec3(0.45, 0.65, 0.88), vec3(0.78, 0.88, 0.96), uv.y);
  vec3 col = mix(skyNight, skyDay, daylight);
  float dusk = exp(-pow(sin(sunAng) * 3.0, 2.0));
  col += vec3(0.85, 0.38, 0.15) * dusk * 0.35;
  vec2 p = (uv - vec2(0.5, 0.5)) * vec2(1.6, 1.0);
  vec2 sp = (uv - sunPos) * vec2(1.6, 1.0);
  col += vec3(1.0, 0.85, 0.45) * exp(-dot(sp, sp) * 90.0) * daylight;
  float building = 0.0;
  float windows = 0.0;
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float bx = -0.72 + fi * 0.24;
    float bh = 0.28 + hash21(vec2(fi, 31.0)) * 0.42;
    float b = sdBox2(p - vec2(bx, -0.5 + bh * 0.5), vec2(0.10, bh * 0.5));
    building = max(building, smoothstep(0.006, -0.006, b));
    vec2 cell = floor((p - vec2(bx, -0.5)) * vec2(28.0, 28.0));
    float lit = smoothstep(0.45, 0.45 + 0.001, hash21(cell + fi * 7.0));
    float winGrid = smoothstep(0.30, 0.20, abs(fract(p.x * 28.0) - 0.5)) * smoothstep(0.30, 0.20, abs(fract(p.y * 28.0) - 0.5));
    windows = max(windows, building * lit * winGrid);
  }
  col = mix(col, mix(vec3(0.08, 0.10, 0.16), vec3(0.42, 0.46, 0.52), daylight), building);
  col += vec3(1.0, 0.78, 0.35) * windows * (1.0 - daylight) * 0.9;
  return col;
}
void main() {
  float ph = fract(uTime / uLoop);
  gl_FragColor = vec4(shade(vUv, ph, uOn), 1.0);
}
