// クロマキー合成と緑の色被り除去(GLSL)
// グリーンバックの人物から緑の強さでマットを作り、スピル除去(gをrとbの平均以下に抑える)あり/なしで天気図へ合成する。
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
  vec2 p = (uv - vec2(0.5, 0.46)) * vec2(1.6, 1.0);
  float bob = sin(ph * TAU * 2.0) * 0.012;
  float head = length(p - vec2(0.0, 0.24 + bob)) - 0.13;
  float body = sdBox2(p - vec2(0.0, -0.16 + bob), vec2(0.20, 0.30)) - 0.08;
  float fg = smoothstep(0.012, -0.012, min(head, body));
  vec3 keyCol = vec3(0.08, 0.78, 0.22);
  vec3 person = mix(vec3(0.93, 0.92, 0.90), vec3(0.96, 0.76, 0.62), smoothstep(0.05, 0.16, p.y));
  float spill = (1.0 - fg) * 0.55 + fg * 0.35;
  vec3 fgCol = person + vec3(0.0, spill * 0.45, 0.0);
  float gCap = (fgCol.x + fgCol.z) * 0.5;
  fgCol.y = mix(fgCol.y, min(fgCol.y, gCap), on);
  vec3 shot = mix(keyCol, fgCol, fg);
  float key = clamp((shot.y - max(shot.x, shot.z)) * 2.2, 0.0, 1.0);
  float alpha = 1.0 - key;
  vec3 bg = mix(vec3(0.10, 0.32, 0.58), vec3(0.35, 0.62, 0.85), uv.y);
  float contour = smoothstep(0.06, 0.0, abs(fract(uv.x * 3.0 + uv.y * 2.0 + 0.35 * sin(uv.y * 9.0)) - 0.5) - 0.44);
  bg += vec3(0.25, 0.35, 0.30) * contour;
  vec3 outCol = mix(bg, shot, alpha);
  float fringe = smoothstep(0.05, 0.0, abs(min(head, body))) * (1.0 - on);
  return outCol + vec3(0.0, fringe * 0.5, 0.0);
}
void main() {
  float ph = fract(uTime / uLoop);
  gl_FragColor = vec4(shade(vUv, ph, uOn), 1.0);
}
