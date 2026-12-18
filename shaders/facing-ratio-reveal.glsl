// 正面から現れるディゾルブ(面の向き)(GLSL)
// 芯の計算: 法線と視線の内積(facing ratio)が閾値を超えた面から先に現れる出現。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「正面を向いた面から先に現れ輪郭が後から付く」、on = 0 が「向きによらず一様にフェードする」。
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
uniform float uLoop;         // ループ秒数(6)
uniform float uOn;           // 1 = 正面を向いた面から先に現れ輪郭が後から付く / 0 = 向きによらず一様にフェードする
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
    vec2 sp = p / 0.40;
    float r2 = dot(sp, sp);
    vec3 col = vec3(0.08, 0.09, 0.12);
    if (r2 < 1.0) {
      vec3 n = vec3(sp.x, sp.y, sqrt(1.0 - r2));
      float facing = n.z;
      float thr = mix(1.05, -0.05, tri);
      float reveal = smoothstep(thr, thr - 0.18, facing);
      float revealOff = smoothstep(1.05, -0.05, tri * 1.1);
      float alpha = mix(revealOff, reveal, on);
      float checker = step(0.5, fract((sp.x + sp.y) * 4.0));
      vec3 surf = mix(vec3(0.25, 0.55, 0.80), vec3(0.95, 0.75, 0.35), checker) * (0.35 + 0.65 * facing);
      col = mix(col, surf, alpha);
    }
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
