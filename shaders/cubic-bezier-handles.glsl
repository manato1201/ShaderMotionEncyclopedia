// ベジェイージングの速度変化(GLSL)
// cubic-bezier(0.42,0,0.18,1) を二分法で解いてボールの往復位置を決め、残像 9 個で速度分布を見せる最小形。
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

  vec3 col = mix(vec3(0.72,0.78,0.86), vec3(0.92,0.94,0.96), uv.y);
  col = mix(col, vec3(0.45,0.48,0.52), rbox(uv,vec2(0.5,0.22),vec2(0.5,0.06)));
  float leg = t01<0.5 ? t01*2.0 : (1.0-t01)*2.0;
  float lo=0.0; float hi=1.0;
  for (int i=0;i<16;i++) {
    float mid=(lo+hi)*0.5;
    float sx=3.0*(1.0-mid)*(1.0-mid)*mid*0.42+3.0*(1.0-mid)*mid*mid*0.18+mid*mid*mid;
    if (sx<leg) { lo=mid; } else { hi=mid; }
  }
  float s=(lo+hi)*0.5;
  float eased=3.0*(1.0-s)*s*s+s*s*s;
  float e = mix(leg,eased,on);
  float x = t01<0.5 ? mix(0.14,0.86,e) : mix(0.86,0.14,e);
  float ghost=0.0;
  for (int i=1;i<10;i++) {
    float gu=fract(t01-float(i)*0.013);
    float gl=gu<0.5?gu*2.0:(1.0-gu)*2.0;
    float ge=mix(gl,gl*gl*(3.0-2.0*gl),on);
    float gx=gu<0.5?mix(0.14,0.86,ge):mix(0.86,0.14,ge);
    ghost=max(ghost,disc(uv,vec2(gx,0.36),0.055)*(1.0-float(i)*0.08));
  }
  col=mix(col,vec3(0.95,0.55,0.35),ghost*0.45);
  col=mix(col,vec3(0.85,0.25,0.18),disc(uv,vec2(x,0.36),0.075));
  fx=on*(0.4+0.6*abs(e-leg)*3.0);
  gl_FragColor = vec4(col, 1.0);
}
