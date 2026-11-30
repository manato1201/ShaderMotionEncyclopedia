// ドメインワープ(座標をノイズで歪ませる。大理石の模様)
// fBm の値をそのまま使う代わりに、fBm で作ったずれ q で座標を動かし、さらに q で動かした座標の fBm で r を作り、
//   f = fbm(p + k·r)    r = fbm3(p + k·q + 漂い)    q = fbm3(p)
// の 2 段で歪ませる。座標が引き伸ばされ、流れて渦を巻いたような筋になる。漂いは時間で円を描くので 1 周で元に戻る。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix・cameraPosition は Three.js が渡す。

//== vertex ==
varying vec3 vObjPos;
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;

void main() {
  vObjPos = position;                       // 模様は物体の座標で取る(回しても模様が滑らない)
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uWarpOn;     // 比較用: 0 = fBm だけ / 1 = 2 段のドメインワープ
uniform float uScale;      // 模様の細かさ
uniform float uWarp;       // ずらす強さ k
uniform float uDrift;      // 漂いの半径(ノイズの座標)
uniform float uPhase;      // 漂いの角度(ラジアン。時間で 0 → 2π)
uniform vec3 uLightColA;   // 地の色
uniform vec3 uDarkCol;     // 筋の色
uniform vec3 uVeinCol;     // 差し色(強く歪んだ所)
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec3 vObjPos;
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;

float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}

float vnoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  float a = mix(hash13(i), hash13(i + vec3(1, 0, 0)), u.x);
  float b = mix(hash13(i + vec3(0, 1, 0)), hash13(i + vec3(1, 1, 0)), u.x);
  float c = mix(hash13(i + vec3(0, 0, 1)), hash13(i + vec3(1, 0, 1)), u.x);
  float d = mix(hash13(i + vec3(0, 1, 1)), hash13(i + vec3(1, 1, 1)), u.x);
  return mix(mix(a, b, u.y), mix(c, d, u.y), u.z);
}

float fbm(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = p * 2.02 + 7.3;
    a *= 0.5;
  }
  return v / 0.9375;   // 0..1 付近
}

// 3 成分の fBm(成分ごとに座標をずらして別の値にする)。−1..1 付近
vec3 fbm3(vec3 p) {
  return vec3(fbm(p), fbm(p + vec3(5.2, 1.3, 2.8)), fbm(p + vec3(1.7, 9.2, 4.1))) * 2.0 - 1.0;
}

void main() {
  vec3 p = vObjPos * uScale;
  vec3 drift = vec3(cos(uPhase), sin(uPhase), 0.0) * uDrift;
  vec3 q = vec3(0.0);
  vec3 r = vec3(0.0);
  float f;
  if (uWarpOn > 0.5) {
    q = fbm3(p);
    r = fbm3(p + uWarp * q + drift);
    f = fbm(p + uWarp * r);
  } else {
    f = fbm(p + drift);
  }

  // 色: 明るい地に暗い筋。強く歪んだ所(r が大きい所)だけ差し色を少し混ぜる
  float t = smoothstep(0.25, 0.75, f);
  vec3 albedo = mix(uLightColA, uDarkCol, t * t);
  albedo = mix(albedo, uVeinCol, smoothstep(0.5, 1.1, length(r)) * 0.55);

  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  vec3 H = normalize(uLightDir + V);
  float ndl = max(dot(N, uLightDir), 0.0);
  float spec = pow(max(dot(N, H), 0.0), 80.0) * 0.35 * ndl;   // 磨いた石のつや
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 col = albedo * (ambient + uLightColor * ndl) / 3.14159265 + uLightColor * spec;

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
