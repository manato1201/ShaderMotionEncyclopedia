// 切り返しで会話を組み立てる(GLSL)
// 1.5 秒ごとに話す側へ寄る切り返しを 4 ショットで回し、off は引きの固定画にする最小形。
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

  vec3 col=mix(vec3(0.36,0.30,0.28),vec3(0.62,0.54,0.46),uv.y);
  float shot=floor(t01*4.0);
  float leftClose=mod(shot,2.0)<0.5?1.0:0.0;
  float scaleL=mix(1.0,mix(0.85,1.45,leftClose),on);
  float scaleR=mix(1.0,mix(1.45,0.85,leftClose),on);
  vec2 cL=vec2(mix(0.30,0.42,leftClose*on),0.52);
  vec2 cR=vec2(mix(0.70,0.58,(1.0-leftClose)*on),0.52);
  float figL=max(disc(uv,cL+vec2(0.0,0.16*scaleL),0.10*scaleL),rbox(uv,cL-vec2(0.0,0.10*scaleL),vec2(0.16*scaleL,0.20*scaleL)));
  float figR=max(disc(uv,cR+vec2(0.0,0.16*scaleR),0.10*scaleR),rbox(uv,cR-vec2(0.0,0.10*scaleR),vec2(0.16*scaleR,0.20*scaleR)));
  col=mix(col,vec3(0.25,0.42,0.68),figL);
  col=mix(col,vec3(0.78,0.38,0.30),figR);
  fx=on*max(figL,figR);
  gl_FragColor = vec4(col, 1.0);
}
