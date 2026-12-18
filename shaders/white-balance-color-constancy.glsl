// ホワイトバランス(白を白く)(GLSL)
// 芯の計算: 画面の平均色から光源色を推定し、チャンネルゲインで白を白に戻す。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「照明が変わっても白いシャツと紙が白く記録される」、on = 0 が「光源の色がかぶる」。
// 近似の明記: 光源推定はグレーワールド仮説(平均色=灰色)の最小形。実際のカメラの推定はより複雑。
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
uniform float uLoop;         // ループ秒数(8)
uniform float uOn;           // 1 = 照明が変わっても白いシャツと紙が白く記録される / 0 = 光源の色がかぶる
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
    float warm = tri;
    vec3 illuminant = mix(vec3(0.82, 0.90, 1.05), vec3(1.10, 0.82, 0.55), warm);
    vec3 albedo = vec3(0.92, 0.92, 0.90);
    if (uv.x > 0.34 && uv.x < 0.66 && uv.y > 0.28 && uv.y < 0.74) albedo = vec3(0.72, 0.28, 0.24);
    if (uv.x >= 0.66 && uv.y > 0.28 && uv.y < 0.74) albedo = vec3(0.28, 0.52, 0.72);
    if (uv.y <= 0.28) albedo = vec3(0.48, 0.38, 0.28);
    vec3 lit = albedo * illuminant;
    vec3 grayWorld = illuminant * vec3(0.62, 0.60, 0.58);
    float meanGray = (grayWorld.x + grayWorld.y + grayWorld.z) / 3.0;
    vec3 gain = vec3(meanGray / max(grayWorld.x, 0.01), meanGray / max(grayWorld.y, 0.01), meanGray / max(grayWorld.z, 0.01));
    vec3 col = lit * mix(vec3(1.0, 1.0, 1.0), gain, on);
    return clamp3(col);
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
