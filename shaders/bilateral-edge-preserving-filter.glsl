// エッジを残すぼかし(バイラテラルフィルタ)(GLSL)
// 粒の粗い風景を9x9近傍で平均し、空間重みに色差重み(許容0.16)を掛けるかどうかで輪郭の滲みを比べる。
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
vec3 scene(vec2 p) {
  float ridge = 0.62 - 0.28 * abs(p.x - 0.45) - 0.10 * noise2(p * 6.0);
  vec3 col = mix(vec3(0.62, 0.76, 0.90), vec3(0.85, 0.90, 0.95), p.y);
  col = mix(col, vec3(0.25, 0.38, 0.42), smoothstep(ridge + 0.01, ridge - 0.01, p.y));
  col = mix(col, vec3(0.16, 0.34, 0.22), smoothstep(0.30, 0.28, p.y + 0.08 * noise2(p * 14.0)));
  col = mix(col, vec3(0.95, 0.96, 0.98), smoothstep(0.66, 0.68, p.y) * smoothstep(0.78, 0.72, p.y));
  float grain = hash21(floor(p * vec2(320.0, 200.0))) - 0.5;
  return col + grain * 0.22;
}
vec3 shade(vec2 uv, float ph, float on) {
  float radius = 2.2 + 1.6 * (0.5 - 0.5 * cos(ph * TAU));
  vec2 texel = vec2(1.0 / 320.0, 1.0 / 200.0) * radius;
  vec3 center = scene(uv);
  vec3 sum = vec3(0.0, 0.0, 0.0); float wsum = 0.0;
  for (int j = -4; j <= 4; j++) {
    for (int i = -4; i <= 4; i++) {
      vec2 off = vec2(float(i), float(j));
      vec3 c = scene(uv + off * texel);
      float ws = exp(-dot(off, off) / 8.0);
      vec3 dc = c - center;
      float wr = exp(-dot(dc, dc) / (2.0 * 0.16 * 0.16));
      float w = ws * mix(1.0, wr, on);
      sum += c * w; wsum += w;
    }
  }
  return sum / max(wsum, 0.0001);
}
void main() {
  float ph = fract(uTime / uLoop);
  gl_FragColor = vec4(shade(vUv, ph, uOn), 1.0);
}
