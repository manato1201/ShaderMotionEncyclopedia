// 時間ディザの半透明(点滅で薄く見せる)(GLSL)
// 濃さ 22〜62% を 2×2 のベイヤー配置とフレーム反転で作り、off では全体が点滅する最小形。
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

  vec3 col=mix(vec3(0.30,0.36,0.48),vec3(0.62,0.70,0.82),uv.y);
  for (int i=0;i<4;i++) {
    col=mix(col,vec3(0.78,0.80,0.84),rbox(uv,vec2(0.14+float(i)*0.24,0.5),vec2(0.045,0.5)));
  }
  float fig=max(disc(uv,vec2(0.5,0.72),0.11),rbox(uv,vec2(0.5,0.42),vec2(0.16,0.30)));
  float alpha=0.42+0.20*sin(phase);
  vec2 cell=mod(floor(uv*vec2(320.0,200.0)),2.0);
  float bayer=(cell.x+cell.y*2.0)/4.0;
  float frame=mod(floor(t01*120.0),2.0);
  float keepOn=step(fract(bayer+frame*0.5),alpha);
  float keepOff=frame;
  float keep=mix(keepOff,keepOn,on);
  col=mix(col,vec3(0.85,0.45,0.35),fig*keep);
  fx=on*fig*alpha;
  gl_FragColor = vec4(col, 1.0);
}
