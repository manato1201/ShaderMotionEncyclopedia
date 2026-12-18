// ACESトーンマッピング(明部の白飛びを滑らかに)(GLSL)
// 芯の計算: HDR値に露出を掛け、ACES近似曲線 x(2.51x+0.03)/(x(2.43x+0.59)+0.14) で明部の肩を滑らかに白へ抜けさせる。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「ACES近似曲線で明部の階調が残る」、on = 0 が「単純クランプで明部が平らな白に潰れる」。
// 近似の明記: 正式なACES色変換全体ではなく、広く使われる有理関数近似(Narkowicz近似)だけを使う。
// ph はループ内の位置(0..1)。時間の係数は整数周期か往復(tri)なので、ループの頭と尻で絵が一致する。
// Three.js の ShaderMaterial 用。position・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。

//== vertex ==
varying vec2 vUv;
varying float vDepth;

void main() {
  vUv = uv;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime;         // 秒
uniform float uLoop;         // ループ秒数(5)
uniform float uOn;           // 1 = ACES近似曲線で明部の階調が残る / 0 = 単純クランプで明部が平らな白に潰れる
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec2 vUv;
varying float vDepth;

const float TAU = 6.28318530718;
float hash21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * vnoise(p); p = p * 2.03 + vec2(17.3, 9.1); a *= 0.5; }
  return v;
}
float segd(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
  return length(pa - ba * h);
}
vec3 clamp3(vec3 c) {
  return vec3(clamp(c.x, 0.0, 1.0), clamp(c.y, 0.0, 1.0), clamp(c.z, 0.0, 1.0));
}
vec3 shade(vec2 uv, float ph, float on) {
  vec2 p = (uv - 0.5) * vec2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float exposure = exp2(mix(-0.85, 0.85, tri));
    vec3 hdr = mix(vec3(0.05, 0.08, 0.16), vec3(0.55, 0.38, 0.22), uv.y);
    hdr += vec3(6.0, 4.2, 2.4) * exp(-length(p - vec2(-0.45, 0.22)) * 5.0);
    hdr += vec3(3.2, 0.7, 0.5) * exp(-length(p - vec2(0.35, -0.05)) * 9.0);
    hdr += vec3(0.4, 1.8, 3.0) * exp(-length(p - vec2(0.62, 0.28)) * 11.0);
    hdr += vec3(0.25, 0.22, 0.18) * step(0.62, uv.y) * step(uv.x, 0.55);
    vec3 x = hdr * exposure;
    vec3 mapped = clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
    vec3 col = mix(clamp(x, 0.0, 1.0), mapped, on);
    return vec3(sqrt(max(col.x, 0.0)), sqrt(max(col.y, 0.0)), sqrt(max(col.z, 0.0)));
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
