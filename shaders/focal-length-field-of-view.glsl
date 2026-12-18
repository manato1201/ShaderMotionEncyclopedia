// 焦点距離と画角(24〜85mm)(GLSL)
// 撮影位置を固定し、焦点距離 24〜85mm に対応する倍率で街並みを拡大する最小形。off は 35mm 固定。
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
uniform float uLoop; // @default 10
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

  float k=0.5-0.5*cos(phase);
  float focal=mix(35.0,mix(24.0,85.0,k),on);
  float zoom=focal/35.0;
  vec2 p=(uv-vec2(0.5,0.45))*vec2(1.6,1.0)/zoom+vec2(0.5,0.45);
  vec3 col=mix(vec3(0.55,0.68,0.82),vec3(0.85,0.88,0.90),p.y);
  for (int i=0;i<6;i++) {
    float x=0.08+float(i)*0.17;
    float h=0.28+0.22*hash21(vec2(float(i),4.0));
    col=mix(col,vec3(0.62,0.55,0.48),rbox(p,vec2(x,h*0.5+0.12),vec2(0.065,h*0.5)));
  }
  col=mix(col,vec3(0.70,0.38,0.28),rbox(p,vec2(0.5,0.55),vec2(0.045,0.43)));
  col=mix(col,vec3(0.35,0.48,0.42),smoothstep(0.10,0.02,length((p-vec2(0.5,1.02))*vec2(1.0,1.8))));
  col=mix(col,vec3(0.42,0.44,0.46),rbox(p,vec2(0.5,0.06),vec2(0.6,0.06)));
  fx=on*clamp((focal-24.0)/61.0,0.15,1.0);
  gl_FragColor = vec4(col, 1.0);
}
