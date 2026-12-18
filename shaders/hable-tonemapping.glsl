// フィルム調トーンマッピング(Hable)(GLSL)
// Hable 曲線(A=0.15,B=0.50,C=0.10,D=0.20,E=0.02,F=0.30)を夕景の HDR 値へ適用し、off の単純な切り取りと比べる最小形。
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

  float exposure=mix(0.7,1.6,0.5-0.5*cos(phase));
  vec3 hdr=mix(vec3(0.02,0.03,0.10),vec3(0.45,0.22,0.08),pow(uv.y,1.5));
  float sunD=length((uv-vec2(0.62,0.58))*vec2(1.6,1.0));
  hdr+=vec3(16.0,9.0,3.5)*exp(-sunD*sunD*160.0);
  hdr+=vec3(1.2,0.55,0.18)*exp(-sunD*5.0);
  float ridge=0.34+0.05*sin(uv.x*17.0)+0.03*sin(uv.x*41.0);
  hdr=mix(hdr,vec3(0.015,0.02,0.035),smoothstep(ridge+0.01,ridge-0.01,uv.y));
  vec3 x=hdr*exposure*2.0;
  vec3 mapped=((x*(0.15*x+0.05)+0.004)/(x*(0.15*x+0.50)+0.06))-0.0333;
  mapped=mapped/0.933;
  vec3 col=mix(clamp(x,vec3(0.0,0.0,0.0),vec3(1.0,1.0,1.0)),clamp(mapped,vec3(0.0,0.0,0.0),vec3(1.0,1.0,1.0)),on);
  col=pow(col,vec3(0.4545,0.4545,0.4545));
  fx=on*clamp(exposure-0.6,0.1,1.0);
  gl_FragColor = vec4(col, 1.0);
}
