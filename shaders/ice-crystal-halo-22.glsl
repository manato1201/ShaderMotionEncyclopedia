// 太陽の周りの氷晶ハロ(22度環)(GLSL)
// 太陽から半径一定の環を描き、内側を赤・外側を青に色分けする 22 度ハロの最小形。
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

  vec3 col=mix(vec3(0.55,0.70,0.88),vec3(0.82,0.90,0.97),uv.y);
  vec2 c=vec2(0.5,0.62);
  float r=length((uv-c)*vec2(1.6,1.0));
  float ring=exp(-pow((r-0.34)*22.0,2.0));
  vec3 ringCol=mix(vec3(0.95,0.35,0.22),vec3(0.35,0.55,0.95),clamp((r-0.30)/0.09,0.0,1.0));
  col=mix(col,col*0.92,smoothstep(0.34,0.30,r)*on);
  col+=ringCol*ring*0.75*on;
  col+=vec3(1.0,0.92,0.75)*exp(-r*r*90.0)*1.4;
  col=mix(col,vec3(0.94,0.96,0.99),rbox(uv,vec2(0.5,0.10),vec2(0.5,0.10)));
  fx=on*ring;
  gl_FragColor = vec4(col, 1.0);
}
