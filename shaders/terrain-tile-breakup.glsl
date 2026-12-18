// 地形タイルの繰り返し崩し
// 草タイル(クローバーの斑点+土の斑点+粒)をそのまま並べると格子が読める。
// タイルごとに 90 度刻みの回転とずらしを与え、マクロ変調と別倍率の重ね貼りを加えて崩す。
// uOn = 0 では素のタイリング(比較用)。Three.js の ShaderMaterial 用。

//== vertex ==
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vDepth;

void main() {
  vUv = uv;
  vec3 pos = position;
  vec3 nrm = normal;
  vec4 world = modelMatrix * vec4(pos, 1.0);
  vWorld = world.xyz;
  vNormal = normalize(mat3(modelMatrix) * nrm);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==

uniform float uTime;
uniform float uLoop;
uniform float uOn;
uniform float uBreakup;  // 繰り返し崩しの強さ 0..1
uniform float uTile;  // タイルの一辺(m)
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vDepth;
const float TAU = 6.28318530718;
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 345.45));
  p += dot(p, p + 34.345);
  return fract(p.x * p.y);
}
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
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + vec2(11.7, 5.3);
    a *= 0.5;
  }
  return v;
}
// 拡散+半球環境光+霧。albedo は線形色
vec3 shade(vec3 albedo, vec3 n) {
  float ndl = max(dot(n, uLightDir), 0.0);
  vec3 amb = mix(uGroundColor, uSkyColor, n.y * 0.5 + 0.5);
  return albedo * (uLightColor * ndl * 0.52 + amb * 0.75);
}
vec3 applyFog(vec3 col) {
  float f = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  return mix(col, uFogColor, f * f);
}

// 草タイル 1 枚の模様(tuv は 0..1)。斑点の位置が固定なので繰り返しが読める
vec3 tilePattern(vec2 tuv) {
  vec2 warp = vec2(vnoise(tuv * 9.0 + 3.0), vnoise(tuv * 9.0 + 41.0)) - 0.5;
  vec2 q = tuv + warp * 0.16;
  vec3 base = mix(vec3(0.022, 0.088, 0.02), vec3(0.078, 0.185, 0.036), fbm(tuv * 6.0));
  // 土の露出(いびつな一か所)と、その中の小石
  float soil = 1.0 - smoothstep(0.09, 0.19, length((q - vec2(0.72, 0.28)) * vec2(1.0, 1.5)));
  base = mix(base, vec3(0.17, 0.115, 0.06) * (0.7 + 0.6 * vnoise(tuv * 40.0)), soil * 0.92);
  float pebble = 1.0 - smoothstep(0.022, 0.03, length(q - vec2(0.70, 0.30)));
  pebble = max(pebble, 1.0 - smoothstep(0.014, 0.022, length(q - vec2(0.79, 0.25))));
  base = mix(base, vec3(0.30, 0.28, 0.24), pebble);
  // 若葉の群れ(小さな葉の集まり)
  float herb = 1.0 - smoothstep(0.10, 0.22, length(q - vec2(0.28, 0.68)));
  float leaves = smoothstep(0.52, 0.62, vnoise(q * 34.0));
  base = mix(base, vec3(0.17, 0.34, 0.075), herb * leaves);
  // 草の葉脈: 向きの違う細い筋を 2 層
  float b1 = vnoise(vec2(q.x * 70.0 + q.y * 22.0, q.y * 11.0));
  float b2 = vnoise(vec2(q.y * 64.0 - q.x * 26.0, q.x * 10.0) + 7.0);
  base *= 0.62 + 0.76 * mix(b1, b2, vnoise(tuv * 4.0 + 19.0));
  return base;
}
void main() {
  float phase = uTime / uLoop * TAU;
  vec3 n = normalize(vNormal);
  vec2 p = vWorld.xz;
  vec2 tileUv = p / uTile;
  vec3 plain = tilePattern(fract(tileUv));
  // 崩し: タイルごとに回転+ずらし
  vec2 cell = floor(tileUv);
  float rnd = hash21(cell);
  float ang = floor(rnd * 4.0) * (TAU / 4.0);
  vec2 c = fract(tileUv) - 0.5;
  mat2 rot = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
  vec2 offs = (vec2(hash21(cell + 7.0), hash21(cell + 13.0)) - 0.5) * 0.7;
  vec3 broken = tilePattern(fract(rot * c + 0.5 + offs));
  // 重ね貼り: 別倍率・30 度回した同じ模様を薄く
  mat2 rot2 = mat2(0.866, -0.5, 0.5, 0.866);
  vec3 overlay = tilePattern(fract(rot2 * p / (uTile * 2.7)));
  broken = mix(broken, overlay, 0.34);
  // マクロ変調: 大きなまだらで明暗と色味を揺らす
  float macro = fbm(p * 0.32 + 17.0);
  broken *= 0.72 + 0.55 * macro;
  broken = mix(broken, broken * vec3(1.25, 1.1, 0.7), smoothstep(0.58, 0.8, macro) * 0.5);
  vec3 albedo = mix(plain, broken, uBreakup * uOn);
  // 流れる雲の影(大きなまだらが動くと繰り返しがさらに読めない)
  vec2 drift = vec2(cos(phase), sin(phase)) * 1.1;
  float cloudShadow = smoothstep(0.52, 0.78, fbm(p * 0.20 + drift + 31.0));
  albedo *= 1.0 - 0.30 * cloudShadow * uOn;
  vec3 col = shade(albedo, n);
  gl_FragColor = vec4(applyFog(col), 1.0);
}
