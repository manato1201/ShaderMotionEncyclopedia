// エラー時の横揺れ(入力フォーム)(GLSL)
// 失敗時に振幅が exp(-3.2t) で減衰する約 9Hz の横揺れを与え、off では成功と同じ弾みに替える最小形。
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

  vec3 col = mix(vec3(0.82,0.85,0.88), vec3(0.94,0.95,0.96), uv.y);
  float local=fract(t01*2.0)*5.0;
  float dt=max(local-2.3,0.0);
  float act=step(2.3,local)*step(local,4.3);
  float shake=act*on*0.045*exp(-dt*3.2)*sin(dt*56.55);
  float pop=act*(1.0-on)*0.05*sin(clamp(dt/0.9,0.0,1.0)*3.14159);
  vec2 o=vec2(shake,pop);
  col=mix(col,vec3(1.0,1.0,1.0),rbox(uv,vec2(0.5,0.55)+o,vec2(0.34,0.36)));
  float field=rbox(uv,vec2(0.5,0.62)+o,vec2(0.26,0.055));
  vec3 fieldCol=mix(vec3(0.75,0.78,0.82),vec3(0.85,0.25,0.22),act*on);
  fieldCol=mix(fieldCol,vec3(0.20,0.65,0.40),act*(1.0-on));
  col=mix(col,fieldCol,field);
  col=mix(col,vec3(0.16,0.42,0.85),rbox(uv,vec2(0.5,0.36)+o,vec2(0.26,0.06)));
  fx=on*act*(0.4+0.6*exp(-dt*3.2));
  gl_FragColor = vec4(col, 1.0);
}
