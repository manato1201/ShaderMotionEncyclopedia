// 霧・水の中で光が指数的に弱まる(ベール・ランベルト)(GLSL)
// 奥へ並ぶ 7 基の灯りの明るさを、on では exp(-σd)(σ=0.34)、off では線形 max(0,1-σd) で決める最小形。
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

  vec3 col = mix(vec3(0.05,0.10,0.16), vec3(0.35,0.48,0.58), uv.y);
  col = mix(col, vec3(0.10,0.14,0.16), rbox(uv,vec2(0.5,0.16),vec2(0.5,0.16)));
  float glow = 0.0;
  for (int i=0;i<7;i++) {
    float d = float(i)*1.6;
    float bright = mix(max(0.0,1.0-0.34*d), exp(-0.34*d), on);
    vec2 c = vec2(0.10+float(i)*0.13, 0.30+float(i)*0.055);
    float r = 0.055-float(i)*0.005;
    glow = max(glow, disc(uv,c,r)*bright);
    col = mix(col, vec3(0.08,0.08,0.09), rbox(uv,vec2(c.x,c.y-0.10),vec2(0.012,0.10)));
  }
  float mist = 0.25+0.20*vnoise(vec2(uv.x*4.0+sin(phase),uv.y*3.0));
  col = mix(col, vec3(0.65,0.75,0.82), mist*uv.x*0.5);
  col += vec3(1.0,0.72,0.35)*glow*1.6;
  fx = on*glow;
  gl_FragColor = vec4(col, 1.0);
}
