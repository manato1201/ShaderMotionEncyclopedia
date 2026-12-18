// 編集モードへの切替(GLSL)
// 編集モードでツールバー・選択枠・スライダーが現れ、off では小さな点だけが変わる最小形。切替は約 0.8 秒。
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

  vec3 col=mix(vec3(0.85,0.87,0.90),vec3(0.95,0.95,0.95),uv.y);
  col=mix(col,vec3(0.14,0.15,0.18),rbox(uv,vec2(0.5,0.52),vec2(0.38,0.42)));
  col=mix(col,vec3(0.55,0.72,0.88),rbox(uv,vec2(0.44,0.55),vec2(0.30,0.30)));
  col=mix(col,vec3(0.35,0.55,0.35),rbox(uv,vec2(0.44,0.36),vec2(0.30,0.11)));
  float amt=smoothstep(0.36,0.46,t01)-smoothstep(0.82,0.92,t01);
  float edit=clamp(amt,0.0,1.0);
  float ui=edit*on;
  col=mix(col,vec3(0.22,0.25,0.32),rbox(uv,vec2(mix(0.95,0.80,ui),0.52),vec2(0.07,0.36))*ui);
  float frame=max(rbox(uv,vec2(0.44,0.72),vec2(0.20,0.012)),rbox(uv,vec2(0.44,0.38),vec2(0.20,0.012)));
  col=mix(col,vec3(1.0,0.82,0.35),frame*ui);
  for (int i=0;i<3;i++) {
    col=mix(col,vec3(0.35,0.38,0.44),rbox(uv,vec2(0.44,0.24-float(i)*0.06),vec2(0.28,0.014))*ui);
  }
  col=mix(col,vec3(1.0,0.82,0.35),disc(uv,vec2(0.84,0.90),0.022)*edit);
  fx=on*edit;
  gl_FragColor = vec4(col, 1.0);
}
