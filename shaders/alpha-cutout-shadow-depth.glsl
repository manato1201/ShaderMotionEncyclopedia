// 葉影の切り抜き(アルファテスト影)(GLSL)
// 葉カードの影を、on ではアルファで切り抜いた葉形、off では四角い板の影として地面に落とす最小形。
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

  vec3 col = mix(vec3(0.55,0.62,0.45), vec3(0.75,0.80,0.62), uv.y);
  float sway = sin(phase*2.0)*0.02;
  float shadow = 0.0; float leaf = 0.0;
  for (int i=0;i<12;i++) {
    float fi = float(i);
    vec2 c = vec2(0.12+0.76*hash21(vec2(fi,3.0)), 0.62+0.30*hash21(vec2(fi,7.0)));
    vec2 d = (uv-c-vec2(sway,0.0))*vec2(1.4,1.0);
    leaf = max(leaf, smoothstep(0.075,0.06,length(d)));
    vec2 sc = c+vec2(0.10,-0.42);
    vec2 sd = (uv-sc-vec2(sway,0.0))*vec2(1.4,1.0);
    float cut = smoothstep(0.075,0.06,length(sd));
    float solid = rbox(uv, sc+vec2(sway,0.0), vec2(0.055,0.075));
    shadow = max(shadow, mix(solid, cut, on));
  }
  col = mix(col, vec3(0.16,0.20,0.14), shadow*0.75);
  col = mix(col, vec3(0.16,0.42,0.20), leaf);
  fx = on*shadow;
  gl_FragColor = vec4(col, 1.0);
}
