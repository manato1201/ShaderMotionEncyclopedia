// 布シミュレーションの硬さ(伸びにくく曲がりやすい)(GLSL)
// on では伸び約 2% に抑えて折り目 7 本を波打たせ、off では約 38% 伸びて模様も引き伸ばす旗の最小形。デモ側も拘束ソルバではなく頂点変形で見せる。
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
uniform float uLoop; // @default 6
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

  vec3 col=mix(vec3(0.68,0.78,0.90),vec3(0.92,0.94,0.95),uv.y);
  float wind=0.5+0.5*sin(phase);
  float stretch=mix(0.38,0.02,on)*wind;
  vec2 p=uv;
  p.y=0.88-(0.88-uv.y)/(1.0+stretch);
  float fold=sin((uv.x*7.0+sin(phase)*0.4)*6.28318)*0.035*(0.4+wind);
  float cloth=rbox(vec2(p.x+fold*(0.88-p.y),p.y),vec2(0.52,0.55),vec2(0.34,0.33));
  float check=mod(floor(p.x*14.0)+floor(p.y*10.0),2.0);
  vec3 clothCol=mix(vec3(0.88,0.42,0.30),vec3(0.95,0.90,0.82),check);
  clothCol*=0.75+0.45*fold*8.0;
  col=mix(col,clothCol,cloth);
  col=mix(col,vec3(0.35,0.28,0.22),rbox(uv,vec2(0.16,0.52),vec2(0.018,0.44)));
  fx=on*cloth;
  gl_FragColor = vec4(col, 1.0);
}
