// 割り込み可能で可逆な遷移(ドロワー)(GLSL)
// ドロワーの進み具合を現在値として持ち、on では途中で反転し、off では終わるまで受け付けない最小形。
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

  vec3 col=mix(vec3(0.88,0.90,0.93),vec3(0.96,0.96,0.96),uv.y);
  col=mix(col,vec3(0.16,0.17,0.20),rbox(uv,vec2(0.5,0.5),vec2(0.30,0.44)));
  col=mix(col,vec3(0.95,0.95,0.95),rbox(uv,vec2(0.5,0.5),vec2(0.27,0.41)));
  float tri=abs(fract(t01*2.0)*2.0-1.0);
  float progOn=1.0-tri;
  float progOff=step(0.5,fract(t01*2.0));
  float prog=mix(progOff,progOn,on);
  float dx=mix(0.18,0.40,prog);
  col=mix(col,vec3(0.20,0.42,0.78),rbox(uv,vec2(dx,0.5),vec2(0.17,0.41)));
  for (int i=0;i<4;i++) {
    col=mix(col,vec3(0.92,0.92,0.92),rbox(uv,vec2(dx,0.72-float(i)*0.15),vec2(0.12,0.035)));
  }
  fx=on*(0.3+0.7*prog);
  gl_FragColor = vec4(col, 1.0);
}
