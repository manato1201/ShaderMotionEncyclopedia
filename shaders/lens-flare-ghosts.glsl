// レンズフレアのゴースト像列(GLSL)
// 太陽と画面中心を結ぶ直線の反対側へ、倍率を変えてゴースト像 7 個を並べる最小形。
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

  vec3 col=mix(vec3(0.16,0.12,0.30),vec3(0.92,0.55,0.32),pow(uv.y,1.4));
  float ridge=0.30+0.08*sin(uv.x*9.0+1.0);
  col=mix(col,vec3(0.10,0.08,0.18),smoothstep(ridge+0.01,ridge-0.01,uv.y));
  vec2 sun=vec2(0.30+0.40*(0.5-0.5*cos(phase)),0.68+0.08*sin(phase));
  vec2 center=vec2(0.5,0.5);
  float ghost=0.0;
  for (int i=0;i<7;i++) {
    float k=0.45+float(i)*0.40;
    vec2 g=center+(center-sun)*k;
    float r=0.035+float(i)*0.012;
    ghost=max(ghost,disc(uv,g,r)*(0.85-float(i)*0.09));
  }
  col+=vec3(0.55,0.75,1.0)*ghost*0.8*on;
  float sd=length((uv-sun)*vec2(1.6,1.0));
  col+=vec3(1.0,0.75,0.42)*exp(-sd*sd*55.0)*1.8;
  col=mix(col,vec3(1.0,0.95,0.85),disc(uv,sun,0.045));
  fx=on*ghost;
  gl_FragColor = vec4(col, 1.0);
}
