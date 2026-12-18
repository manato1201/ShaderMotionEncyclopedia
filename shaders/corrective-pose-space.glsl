// 曲げても潰れない腕(補正シェイプ)(GLSL)
// 肘の角度14°から128°へ曲げる腕を描き、補正ありでは二頭筋が最大×1.55に盛り上がり、なしでは細く潰れる。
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
  vec2 p = (uv - vec2(0.42, 0.30)) * vec2(1.6, 1.0);
  vec3 bg = mix(vec3(0.16, 0.20, 0.26), vec3(0.30, 0.36, 0.44), uv.y);
  float curl = 0.5 - 0.5 * cos(ph * TAU * 2.0);
  float elbowDeg = mix(14.0, 128.0, curl);
  float pinch = sin(clamp(elbowDeg / 128.0, 0.0, 1.0) * 3.14159 * 0.5);
  vec2 shoulder = vec2(0.0, 0.34);
  vec2 elbow = shoulder + vec2(0.10, -0.52);
  float ang = ((elbowDeg) * 0.0174533);
  vec2 foreDir = vec2(sin(ang) * 0.9, -cos(ang));
  vec2 wrist = elbow + foreDir * 0.50;
  float upperR = 0.105 * mix(1.0 - 0.52 * pinch, 1.0 + 0.55 * pinch, on);
  float dUpper = sdSeg(p, shoulder, elbow) - upperR;
  float dFore = sdSeg(p, elbow, wrist) - 0.075;
  float dHand = length(p - wrist) - 0.085;
  float d = min(dUpper, min(dFore, dHand));
  vec3 skin = vec3(0.90, 0.68, 0.52) * (0.82 + 0.18 * smoothstep(0.10, -0.10, d));
  vec3 col = mix(bg, skin, smoothstep(0.008, -0.008, d));
  float dumbbell = min(length(p - (wrist + vec2(0.10, 0.02))) - 0.09, length(p - (wrist + vec2(-0.10, -0.02))) - 0.09);
  col = mix(col, vec3(0.22, 0.24, 0.28), smoothstep(0.006, -0.006, dumbbell));
  return col;
}
void main() {
  float ph = fract(uTime / uLoop);
  gl_FragColor = vec4(shade(vUv, ph, uOn), 1.0);
}
