// Lシステムの枝分かれ(GLSL)
// 世代が進むごとに枝を増やす最小形。デモ側は再帰で枝を生成し、こちらは世代ごとの出現で同じ考え方を示す。
// 時間は位相 phase = uTime / uLoop * 2π で使い、係数は整数周期なのでループの頭と尻が一致する。
// uOn = 0 が比較の off。Three.js の ShaderMaterial 用(position・uv と行列は Three.js が渡す)。
// @harness geometry=boxes

//== vertex ==
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}

//== fragment ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 10
uniform float uOn; // @default 1
varying vec2 vUv;
const float TAU = 6.28318530718;

float hash21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}
float segd(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a; vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.00001), 0.0, 1.0);
  return length(pa - ba * h);
}
float disc(vec2 p, vec2 c, float r) { return smoothstep(r, r * 0.85, length(p - c)); }
float rbox(vec2 p, vec2 c, vec2 s) {
  vec2 d = abs(p - c) - s;
  return smoothstep(0.01, -0.01, max(d.x, d.y));
}

void main() {
  vec2 uv = vUv;
  float t01 = fract(uTime / uLoop);
  float phase = t01 * TAU;
  float on = uOn;
  float fx = 0.0;

  vec3 col=mix(vec3(0.78,0.86,0.92),vec3(0.94,0.96,0.94),uv.y);
  col=mix(col,vec3(0.45,0.62,0.38),rbox(uv,vec2(0.5,0.08),vec2(0.5,0.08)));
  float gen=mix(0.0,7.0,smoothstep(0.05,0.85,t01));
  float branch=smoothstep(0.020,0.012,segd(uv,vec2(0.5,0.10),vec2(0.5,0.42)));
  float leaf=0.0;
  for (int i=0;i<24;i++) {
    float fi=float(i);
    float depth=1.0+floor(fi/6.0);
    float show=step(depth,gen)*on;
    float ang=(hash21(vec2(fi,5.0))-0.5)*1.7;
    vec2 base=vec2(0.5+(hash21(vec2(fi,9.0))-0.5)*0.34*depth*0.35,0.34+depth*0.11);
    vec2 tip=base+vec2(sin(ang),cos(ang))*(0.20-depth*0.025);
    branch=max(branch,smoothstep(0.014,0.008,segd(uv,base,tip))*show);
    leaf=max(leaf,disc(uv,tip,0.035)*show*step(2.5,depth));
  }
  col=mix(col,vec3(0.36,0.26,0.18),branch);
  col=mix(col,vec3(0.30,0.58,0.28),leaf*0.9);
  fx=on*max(branch,leaf);
  gl_FragColor = vec4(col, 1.0);
}
