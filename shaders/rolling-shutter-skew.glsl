// ローリングシャッターの傾き(GLSL)
// 読み出し 33ms の間にパンで動く分だけ、行ごとに横へずらして柱を傾ける最小形。ずれは見やすさのため誇張している。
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

  float vel=cos(phase*2.0);
  float skew=on*vel*0.16;
  vec2 p=vec2(uv.x+skew*(uv.y-0.5),uv.y);
  vec3 col=mix(vec3(0.62,0.74,0.88),vec3(0.90,0.92,0.94),p.y);
  for (int i=0;i<6;i++) {
    float x=0.10+float(i)*0.16;
    col=mix(col,vec3(0.72,0.62,0.55),rbox(p,vec2(x,0.58),vec2(0.045,0.34)));
    col=mix(col,vec3(0.25,0.32,0.42),rbox(p,vec2(x,0.70),vec2(0.028,0.16)));
  }
  col=mix(col,vec3(0.78,0.80,0.84),rbox(p,vec2(0.5,0.28),vec2(0.42,0.10)));
  col=mix(col,vec3(0.20,0.42,0.68),rbox(p,vec2(0.5,0.30),vec2(0.42,0.035)));
  col=mix(col,vec3(0.40,0.41,0.43),rbox(uv,vec2(0.5,0.10),vec2(0.5,0.10)));
  fx=on*abs(vel);
  gl_FragColor = vec4(col, 1.0);
}
