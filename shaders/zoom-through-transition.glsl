// くぐり抜けズーム(輪を通って替わる)をフラグメントシェーダーで(GLSL)
// 遷移は 2.0〜4.0s(A→B)と 7.0〜9.0s(B→A)の 2.0s ずつ。入れ替えは真ん中の 3.0s / 8.0s。
// 実際には画面全体の板やポスト処理に掛けることが多いが、ここでは物の色に直接掛けて、
// 場面 A / B の入れ替えは色合い(青緑 / 琥珀)で表す(ハーネスで描ける最小の形)。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// @harness geometry=boxes

//== vertex ==
varying vec3 vNormalW;

void main() {
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
}

//== fragment ==
uniform float uTime;          // 秒
uniform float uLoop;          // @default 10
uniform vec2 uResolution;     // @default 640,400

varying vec3 vNormalW;

float inOutCubic(float x) {
  x = clamp(x, 0.0, 1.0);
  return x < 0.5 ? 4.0 * x * x * x : 1.0 - pow(-2.0 * x + 2.0, 3.0) / 2.0;
}

void main() {
  float x = mod(uTime, uLoop);
  float p = 0.0;
  float dir = 0.0;                       // 1 = A→B、-1 = B→A、0 = 遷移の外
  if (x >= 2.0 && x < 4.0) { p = (x - 2.0) / 2.0; dir = 1.0; }
  else if (x >= 7.0 && x < 9.0) { p = (x - 7.0) / 2.0; dir = -1.0; }
  float pe = inOutCubic(p);
  bool sceneB = dir > 0.0 ? p >= 0.5 : dir < 0.0 ? p < 0.5 : (x >= 4.0 && x < 7.0);
  float mixv = dir > 0.0 ? pe : dir < 0.0 ? 1.0 - pe : (sceneB ? 1.0 : 0.0);
  float amount = dir == 0.0 ? 0.0 : sin(3.14159265 * p);

  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  float shade = 0.25 + 0.75 * ndl;
  vec3 colA = mix(vec3(0.89, 0.87, 0.84), vec3(0.25, 0.85, 0.78), 0.45) * shade;
  vec3 colB = mix(vec3(0.89, 0.87, 0.84), vec3(1.0, 0.69, 0.34), 0.45) * shade;
  vec3 sceneCol = sceneB ? colB : colA;
  vec3 accent = vec3(0.247, 0.847, 0.78);

  vec2 ndc = gl_FragCoord.xy / uResolution * 2.0 - 1.0;
  float aspect = uResolution.x / uResolution.y;
  vec2 k = vec2(aspect, 1.0);

  float peEff = dir > 0.0 ? pe : dir < 0.0 ? 1.0 - pe : (sceneB ? 1.0 : 0.0);
  float d = length(ndc * k);
  float r = peEff * 2.2;
  vec3 incoming = colB;   // 円の内側は往復とも場面 B(戻りは縮む)
  vec3 outgoing = colA;
  vec3 col = dir == 0.0 ? sceneCol : (d < r ? incoming : outgoing);
  float bands = smoothstep(0.06, 0.0, abs(fract(d * 2.5) - 0.5) - 0.38);
  col += accent * bands * amount * 0.6;
  if (dir != 0.0) col = mix(col, accent * 1.6, smoothstep(0.03, 0.0, abs(d - r)));
  gl_FragColor = vec4(col, 1.0);
}
