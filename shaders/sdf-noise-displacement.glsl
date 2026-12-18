// 岩肌の凹凸(ノイズ変位)(GLSL)
// 球の輪郭と表面を 4 オクターブ相当のノイズで押し引きし、上向きの面へ苔を付ける最小形。デモ側は頂点変位で岩を作る。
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

  vec3 col=mix(vec3(0.72,0.80,0.88),vec3(0.92,0.93,0.90),uv.y);
  vec2 c=vec2(0.5,0.52);
  vec2 q=(uv-c)*vec2(1.35,1.0);
  float ang=atan(q.y,q.x);
  float n=vnoise(vec2(ang*2.2+7.0,sin(phase)*0.3))*0.6+vnoise(vec2(ang*5.5,3.0))*0.4;
  float radius=mix(0.30,0.24+n*0.13,on);
  float rock=smoothstep(radius,radius-0.015,length(q));
  float shade=0.45+0.55*vnoise(uv*vec2(18.0,14.0));
  vec3 rockCol=vec3(0.42,0.40,0.38)*shade;
  rockCol=mix(rockCol,vec3(0.30,0.52,0.28),smoothstep(0.62,0.78,uv.y)*on*0.7);
  col=mix(col,rockCol,rock);
  col=mix(col,vec3(0.55,0.58,0.55),rbox(uv,vec2(0.5,0.12),vec2(0.5,0.12)));
  fx=on*rock;
  gl_FragColor = vec4(col, 1.0);
}
