// ポアソンディスク散布(GLSL)
// 配置 34 個を、on では近づきすぎない散らばり、off では固まる無作為配置で比べる最小形。デモ側は最小距離 0.92m の棄却法で生成する。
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
uniform float uLoop; // @default 4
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

  vec3 col=mix(vec3(0.42,0.62,0.34),vec3(0.58,0.74,0.42),uv.y);
  float tree=0.0; float trunk=0.0;
  for (int i=0;i<34;i++) {
    float fi=float(i);
    vec2 cell=vec2(mod(fi,6.0),floor(fi/6.0));
    vec2 jitter=vec2(hash21(vec2(fi,11.0)),hash21(vec2(fi,13.0)))-0.5;
    vec2 good=(cell+0.5+jitter*0.45)/vec2(6.0,6.0);
    vec2 bad=vec2(0.5,0.5)+(vec2(hash21(vec2(fi,21.0)),hash21(vec2(fi,23.0)))-0.5)*0.75;
    vec2 p=mix(bad,good,on);
    float appear=smoothstep(fi/34.0,fi/34.0+0.08,t01*1.2);
    tree=max(tree,disc(uv,p+vec2(0.0,0.035),0.045)*appear);
    trunk=max(trunk,rbox(uv,p-vec2(0.0,0.03),vec2(0.008,0.035))*appear);
  }
  col=mix(col,vec3(0.36,0.24,0.16),trunk);
  col=mix(col,vec3(0.16,0.42,0.22),tree);
  fx=on*tree;
  gl_FragColor = vec4(col, 1.0);
}
