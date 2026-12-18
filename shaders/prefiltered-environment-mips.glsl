// 粗さでぼける環境反射(プリフィルタ)(GLSL)
// 粗さ 0.05〜0.90 の金属球 5 個で、粗いほど窓の映り込みが広くぼける最小形。参照ミップ段は粗さに対応させる。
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

  vec3 col=mix(vec3(0.10,0.11,0.14),vec3(0.28,0.32,0.40),uv.y);
  for (int i=0;i<5;i++) {
    float rough=mix(0.05,0.05+float(i)*0.21,on);
    vec2 c=vec2(0.16+float(i)*0.17,0.48);
    vec2 q=(uv-c)/0.075;
    float sphere=smoothstep(1.0,0.92,length(q));
    vec3 n=vec3(q.x,q.y,sqrt(max(0.0,1.0-dot(q,q))));
    float win=exp(-pow((n.x+0.35)*mix(9.0,1.6,rough),2.0))*exp(-pow((n.y-0.35)*mix(9.0,1.6,rough),2.0));
    vec3 sphereCol=vec3(0.35,0.38,0.44)*(0.35+0.65*max(n.z,0.0))+vec3(0.85,0.92,1.0)*win;
    col=mix(col,sphereCol,sphere);
    col=mix(col,vec3(0.16,0.17,0.20),rbox(uv,vec2(c.x,0.30),vec2(0.055,0.10)));
  }
  fx=on*0.8;
  gl_FragColor = vec4(col, 1.0);
}
