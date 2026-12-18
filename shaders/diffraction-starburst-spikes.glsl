// 光条(スターバースト)(GLSL)
// 絞り羽根 8 枚に対応する 8 本の光条を、角度の cos(4θ) の冪で放射させる最小形。off は丸いハロだけ。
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

  vec3 col = mix(vec3(0.03,0.05,0.12), vec3(0.10,0.14,0.26), uv.y);
  for (int i=0;i<7;i++) {
    float x=0.08+float(i)*0.14;
    col=mix(col,vec3(0.05,0.07,0.13),rbox(uv,vec2(x,0.24),vec2(0.055,0.24+0.08*hash21(vec2(float(i),1.0)))));
  }
  vec2 c=vec2(0.5,0.66);
  vec2 q=(uv-c)*vec2(1.6,1.0);
  float r=length(q);
  float ang=atan(q.y,q.x);
  float len=0.34+0.08*sin(phase*2.0);
  float spike=pow(abs(cos(ang*4.0)),36.0)*smoothstep(len,0.02,r);
  float halo=exp(-r*r*28.0);
  col+=vec3(1.0,0.82,0.55)*(halo*1.5+spike*1.3*on);
  col=mix(col,vec3(1.0,0.95,0.85),disc(uv,c,0.035));
  fx=on*spike;
  gl_FragColor = vec4(col, 1.0);
}
