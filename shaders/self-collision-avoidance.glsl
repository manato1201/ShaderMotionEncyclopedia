// 自己衝突回避(腕と体の押し合い)(GLSL)
// 芯の計算: 表面同士のめり込み深さを求め、押し出しと停止で肉の厚みを保つ。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「お腹が押し出されて腕が表面で止まる」、on = 0 が「腕が体にめり込む」。
// 近似の明記: メッシュ同士の衝突解法ではなく、めり込み深さ pen=max(0, r1+r2-d) を求めて表面を押し出す最小形。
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
uniform float uLoop;         // ループ秒数(5) // @default 5
uniform float uOn;           // 1 = お腹が押し出されて腕が表面で止まる / 0 = 腕が体にめり込む // @default 1
uniform vec3 uLightDir; // @default -0.4,0.75,0.5
uniform vec3 uLightColor; // @default 1,1,1
uniform vec3 uSkyColor; // @default 0.2,0.25,0.3
uniform vec3 uGroundColor; // @default 0.02,0.02,0.02
uniform vec3 uFogColor; // @default 0.01,0.01,0.012
uniform float uFogNear; // @default 9
uniform float uFogFar; // @default 30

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
    vec2 bellyC = vec2(0.18, -0.02);
    float bellyR = 0.34;
    float armX = mix(0.72, 0.30, tri);
    vec2 armA = vec2(armX + 0.35, 0.30);
    vec2 armB = vec2(armX, -0.05);
    float armD = segd(p, armA, armB);
    float pen = max(bellyR + 0.085 - length(armB - bellyC), 0.0);
    float push = pen * on;
    vec2 dir = normalize(p - bellyC + vec2(0.001, 0.0));
    float bellyD = length(p - bellyC) - bellyR - push * exp(-pow(length(p - armB) * 3.0, 2.0));
    vec3 col = mix(vec3(0.13, 0.14, 0.18), vec3(0.25, 0.26, 0.32), uv.y);
    col = mix(col, vec3(0.42, 0.55, 0.78), smoothstep(0.012, -0.012, bellyD));
    float overlap = step(armD, 0.085) * step(bellyD, 0.0);
    col = mix(col, vec3(0.96, 0.78, 0.62), smoothstep(0.085, 0.076, armD));
    col = mix(col, vec3(0.90, 0.25, 0.20), overlap * (1.0 - on) * 0.85);
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
