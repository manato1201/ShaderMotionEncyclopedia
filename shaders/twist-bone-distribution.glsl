// 前腕のねじれ分散（ツイストボーン）(GLSL)
// 手首の回転最大 150° を、on では前腕全体へ段階的に、off では手首近くへ集中させて潰す最小形。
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

  vec3 col=mix(vec3(0.78,0.82,0.88),vec3(0.93,0.94,0.95),uv.y);
  float u=clamp((uv.x-0.16)/0.68,0.0,1.0);
  float twist=sin(phase)*2.62;
  float k=mix(smoothstep(0.72,0.97,u),pow(u,1.25),on);
  float pinch=mix(1.0-0.42*exp(-pow(u-0.85,2.0)/0.004)*abs(sin(phase)),1.0,on);
  float halfW=(0.17-0.05*u)*pinch;
  float arm=rbox(uv,vec2(0.5,0.52),vec2(0.34,halfW));
  float stripe=0.5+0.5*sin((uv.y-0.52)*42.0+twist*k*3.0);
  vec3 skin=mix(vec3(0.88,0.68,0.52),vec3(0.55,0.32,0.22),stripe*0.65);
  col=mix(col,skin,arm);
  col=mix(col,vec3(0.30,0.45,0.62),rbox(uv,vec2(0.14,0.52),vec2(0.07,0.20)));
  col=mix(col,vec3(0.88,0.68,0.52),rbox(uv,vec2(0.90,0.52),vec2(0.07,0.11)));
  fx=on*arm;
  gl_FragColor = vec4(col, 1.0);
}
