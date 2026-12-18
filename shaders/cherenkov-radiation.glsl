// チェレンコフ放射(青く光るプール)(GLSL)
// β=0.90、屈折率 1.33 から cosθ=1/(nβ) で決まる約 33° の円錐を、粒子の後方へ引く最小形。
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

  vec3 col = mix(vec3(0.01,0.05,0.14), vec3(0.03,0.16,0.38), uv.y);
  for (int i=0;i<5;i++) {
    float x = 0.16+float(i)*0.17;
    col = mix(col, vec3(0.35,0.42,0.50), rbox(uv,vec2(x,0.42),vec2(0.028,0.36)));
  }
  float px = fract(t01*2.0);
  vec2 p = vec2(0.08+px*0.84, 0.62);
  float cone = 0.0;
  vec2 q = uv-p;
  float ang = atan(abs(q.y),-q.x);
  float behind = step(q.x,0.0)*smoothstep(0.45,0.05,length(q));
  cone = exp(-pow((ang-0.576)*9.0,2.0))*behind;
  float glow = disc(uv,p,0.035);
  col += (vec3(0.25,0.55,1.0)*cone*1.4 + vec3(0.7,0.9,1.0)*glow*1.8)*on;
  col = mix(col, col*vec3(0.7,0.8,1.1)+vec3(0.0,0.03,0.10), on*0.6);
  fx = on*max(cone,glow);
  gl_FragColor = vec4(col, 1.0);
}
