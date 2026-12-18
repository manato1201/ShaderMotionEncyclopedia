// 水滴の表面張力(GLSL)
// on では水滴が球に近く戻り小滴 4 個が吸い寄せられて合体し、off では平たく広がる最小形。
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

  vec3 col = mix(vec3(0.20,0.38,0.20), vec3(0.42,0.62,0.34), uv.y);
  float wob = sin(phase*3.0)*0.05;
  vec2 c = vec2(0.5,0.52);
  vec2 d = uv-c;
  float aspect = mix(1.55,1.0,on);
  float drop = smoothstep(0.24,0.21,length(d*vec2(aspect,1.0-wob*on)));
  float small = 0.0;
  for (int i=0;i<4;i++) {
    float fi=float(i);
    vec2 from = vec2(0.14+0.24*fi, 0.24+0.10*hash21(vec2(fi,2.0)));
    vec2 pos = mix(from, c, on*smoothstep(0.15+fi*0.13,0.55+fi*0.13,t01));
    small = max(small, disc(uv,pos,0.045));
  }
  col = mix(col, vec3(0.55,0.78,0.92), max(drop,small)*0.85);
  col += vec3(0.9,0.9,0.9)*disc(uv,c+vec2(-0.07,0.09),0.045)*0.7;
  fx = on*drop;
  gl_FragColor = vec4(col, 1.0);
}
