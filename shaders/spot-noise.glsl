// 斑点模様のスポットノイズ(GLSL)
// 核の格子 26×15、欠け率 32% で葉っぱ状の核を散らし、最大値で合成する斑点模様の最小形。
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
uniform float uLoop; // @default 8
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

  vec3 col=mix(vec3(0.82,0.84,0.86),vec3(0.94,0.94,0.92),uv.y);
  float vase=smoothstep(0.20,0.17,abs(uv.x-0.5)*(1.0+0.5*sin(uv.y*5.0)))*smoothstep(0.08,0.14,uv.y)*smoothstep(0.92,0.84,uv.y);
  vec2 g=vec2(26.0,15.0);
  vec2 id=floor(uv*g);
  float spot=0.0;
  for (int j=-1;j<=1;j++) for (int i=-1;i<=1;i++) {
    vec2 cell=id+vec2(float(i),float(j));
    float h=hash21(cell);
    if (h>0.32) {
      vec2 c=(cell+0.5+(vec2(hash21(cell+7.0),hash21(cell+13.0))-0.5)*0.6)/g;
      vec2 q=(uv-c)*g;
      float leaf=length(vec2(q.x*(1.0+max(q.y,0.0)*1.4),q.y*0.55));
      spot=max(spot,smoothstep(0.42,0.24,leaf));
    }
  }
  vec3 glaze=mix(vec3(0.88,0.84,0.76),vec3(0.10,0.28,0.38),spot*on);
  col=mix(col,glaze,vase);
  fx=on*spot*vase;
  gl_FragColor = vec4(col, 1.0);
}
