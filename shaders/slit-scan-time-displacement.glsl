// 行ごとに過去を映すスリットスキャン(GLSL)
// 水平8帯ごとに最大 2.2 秒過去の時刻で車を描き、帯の境界で車体が段差になってずれる最小形。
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

  float band=floor(uv.y*8.0)/8.0;
  float delay=on*2.2*(1.0-band);
  float tt=t01*10.0-delay;
  vec3 col=mix(vec3(0.55,0.70,0.88),vec3(0.88,0.82,0.68),uv.y);
  col=mix(col,vec3(0.16,0.16,0.18),rbox(uv,vec2(0.5,0.20),vec2(0.5,0.20)));
  float lane=step(abs(uv.y-0.20),0.012)*step(0.5,fract(uv.x*9.0-tt*0.9));
  col=mix(col,vec3(0.95,0.90,0.75),lane);
  float cx=0.5+sin(tt/10.0*12.56636)*0.32;
  float body=rbox(uv,vec2(cx,0.34),vec2(0.17,0.055));
  float cabin=rbox(uv,vec2(cx-0.02,0.43),vec2(0.10,0.045));
  col=mix(col,vec3(0.85,0.22,0.18),max(body,cabin));
  col=mix(col,vec3(0.65,0.85,0.95),rbox(uv,vec2(cx-0.02,0.44),vec2(0.08,0.03)));
  float wheel=max(disc(uv,vec2(cx-0.11,0.28),0.04),disc(uv,vec2(cx+0.11,0.28),0.04));
  col=mix(col,vec3(0.08,0.08,0.08),wheel);
  fx=on*max(body,wheel);
  gl_FragColor = vec4(col, 1.0);
}
