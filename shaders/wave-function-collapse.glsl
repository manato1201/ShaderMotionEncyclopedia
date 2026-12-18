// 制約で組み上がるタイル生成(波動関数崩壊)(GLSL)
// 芯の計算: 隣接規則に合うタイルだけを残して確定していく波動関数崩壊の考え方を示す。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「道路がつながる整合した街が中心から確定する」、on = 0 が「隣接規則なしで道路が途切れる」。
// 近似の明記: 制約伝播の反復そのものではなく、隣接規則を満たす配置がエントロピーの低い所から確定していく様子を示す最小形。配置は規則を満たすよう事前に決めた例。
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
uniform float uOn;           // 1 = 道路がつながる整合した街が中心から確定する / 0 = 隣接規則なしで道路が途切れる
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
    vec2 grid = vec2(9.0, 9.0);
    vec2 cell = floor(vec2(uv.x, uv.y) * grid);
    vec2 f = fract(vec2(uv.x, uv.y) * grid);
    float entropyOrder = length(cell - vec2(4.0, 4.0)) / 6.0 + hash21(cell) * 0.12;
    float decided = step(entropyOrder, tri * 1.15);
    float roadH = step(abs(f.y - 0.5), 0.13);
    float roadV = step(abs(f.x - 0.5), 0.13);
    float consistent = max(roadH * step(0.5, fract(cell.y * 0.5)), roadV * step(0.5, fract(cell.x * 0.5)));
    float randomRoad = max(roadH, roadV) * step(0.45, hash21(cell + 31.0));
    float road = mix(randomRoad, consistent, on);
    vec3 ground = mix(vec3(0.42, 0.62, 0.36), vec3(0.55, 0.72, 0.42), hash21(cell + 3.0));
    vec3 col = mix(vec3(0.20, 0.22, 0.28), ground, decided);
    col = mix(col, vec3(0.30, 0.30, 0.32), road * decided);
    col = mix(col, vec3(0.95, 0.85, 0.50), road * decided * step(abs(f.x - 0.5), 0.02) * step(0.5, fract(f.y * 3.0)));
    vec2 bf = abs(f - 0.5);
    col = mix(col, vec3(0.12, 0.13, 0.16), smoothstep(0.48, 0.5, max(bf.x, bf.y)) * 0.6);
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
