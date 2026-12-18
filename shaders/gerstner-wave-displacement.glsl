// ゲルストナー波の海面(GLSL)
// 波長 4.6/2.5/1.45m の 3 波を重ね、on では波頭側へ寄せて尖らせる海面の断面の最小形。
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
uniform float uLoop; // @default 5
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

  vec3 col=mix(vec3(0.62,0.76,0.88),vec3(0.88,0.92,0.95),uv.y);
  float x=uv.x*6.28318;
  float h=0.0;
  h+=0.055*sin(x*1.37-phase*3.0);
  h+=0.035*sin(x*2.51+phase*4.0+1.7);
  h+=0.020*sin(x*4.33-phase*5.0+0.6);
  float crest=0.52+h*(1.0+0.9*on);
  float sea=smoothstep(crest+0.01,crest-0.01,uv.y);
  float depth=clamp((crest-uv.y)*2.2,0.0,1.0);
  vec3 seaCol=mix(vec3(0.10,0.45,0.58),vec3(0.02,0.20,0.34),depth);
  float foam=smoothstep(0.035,0.0,abs(uv.y-crest))*on;
  seaCol=mix(seaCol,vec3(0.95,0.95,0.95),foam*0.8);
  col=mix(col,seaCol,sea);
  float buoyY=0.52+0.055*sin(3.14*1.37-phase*3.0)*(1.0+0.9*on);
  col=mix(col,vec3(0.90,0.35,0.20),disc(uv,vec2(0.5,buoyY+0.03),0.035));
  fx=on*max(sea*0.6,foam);
  gl_FragColor = vec4(col, 1.0);
}
