// 歩行の腕振りと体幹の反回旋(GLSL)
// 歩行位相で脚を振り、on では腕を反対側の脚に同期させる側面図の最小形。8 歩行周期でループする。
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

  vec3 col = mix(vec3(0.16,0.18,0.22), vec3(0.45,0.55,0.68), uv.y);
  float belt = step(0.5, fract(uv.x*10.0+phase*1.273));
  col = mix(col, vec3(0.10,0.10,0.12), rbox(uv,vec2(0.5,0.10),vec2(0.5,0.10))*(0.6+0.4*belt));
  float a = phase*8.0;
  float sL = sin(a); float sR = sin(a+3.14159);
  vec2 hip = vec2(0.5,0.48); vec2 sho = vec2(0.5+0.03*sin(a),0.74);
  float body = smoothstep(0.035,0.025,segd(uv,hip,sho));
  float head = disc(uv,vec2(0.53,0.84),0.055);
  float legL = smoothstep(0.030,0.020,segd(uv,hip,vec2(0.5+sL*0.20,0.16)));
  float legR = smoothstep(0.030,0.020,segd(uv,hip,vec2(0.5+sR*0.20,0.16)));
  float armSwingL = mix(sL,sR,on); float armSwingR = mix(sR,sL,on);
  float armL = smoothstep(0.026,0.018,segd(uv,sho,vec2(0.5+armSwingL*0.17,0.44)));
  float armR = smoothstep(0.026,0.018,segd(uv,sho,vec2(0.5+armSwingR*0.17,0.44)));
  col = mix(col, vec3(0.20,0.32,0.55), max(legL,legR));
  col = mix(col, vec3(0.85,0.45,0.30), max(armL,armR));
  col = mix(col, vec3(0.92,0.88,0.80), max(body,head));
  fx = on*(0.5+0.5*abs(sL));
  gl_FragColor = vec4(col, 1.0);
}
