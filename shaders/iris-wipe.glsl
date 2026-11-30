// アイリス(円で閉じて開く)をフラグメントシェーダーで(GLSL)
// 主役の世界座標 uCenter を頂点シェーダーで画面へ写し、ピクセルの位置との距離で円の外を塗りつぶす。
// 半径は「主役から画面のいちばん遠い角までの距離 × open」。open を時間で 1 → 0 → 1 と動かし、閉じた間に場面を入れ替える。
// 実際には画面全体の板(またはポスト処理)に掛けることが多いが、ここでは物の色に直接掛けて、
// 場面 A / B の入れ替えは色合いで表す(ハーネスで描ける最小の形)。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// @harness geometry=boxes

//== vertex ==
uniform vec3 uCenter;         // @default 0,1.2,0

varying vec3 vNormalW;
varying vec2 vCenter;
varying float vAspect;

void main() {
  vec4 c = projectionMatrix * viewMatrix * vec4(uCenter, 1.0);
  vCenter = c.xy / c.w;                                         // 主役の画面上の位置(NDC)
  vAspect = projectionMatrix[1][1] / projectionMatrix[0][0];    // 画面の横 / 縦
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
}

//== fragment ==
uniform float uTime;          // 秒
uniform float uLoop;          // @default 10
uniform vec2 uResolution;     // @default 640,400

varying vec3 vNormalW;
varying vec2 vCenter;
varying float vAspect;

float inOutCubic(float x) {
  x = clamp(x, 0.0, 1.0);
  return x < 0.5 ? 4.0 * x * x * x : 1.0 - pow(-2.0 * x + 2.0, 3.0) / 2.0;
}

// 開き具合(1 = 開く)。2.0s から閉じ、3.7s から開く。7.0s から閉じ、8.7s から開く
float openAt(float x) {
  if (x >= 2.0 && x < 3.7) return 1.0 - inOutCubic((x - 2.0) / 1.4);
  if (x >= 3.7 && x < 5.1) return inOutCubic((x - 3.7) / 1.4);
  if (x >= 7.0 && x < 8.7) return 1.0 - inOutCubic((x - 7.0) / 1.4);
  if (x >= 8.7) return inOutCubic((x - 8.7) / 1.3);
  return 1.0;
}

void main() {
  float x = mod(uTime, uLoop);
  bool sceneB = x >= 3.55 && x < 8.55;                          // 閉じきった間に入れ替える

  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = sceneB ? vec3(0.25, 0.85, 0.78) : vec3(0.89, 0.87, 0.84);
  vec3 col = base * (0.18 + 0.82 * ndl);

  vec2 ndc = gl_FragCoord.xy / uResolution * 2.0 - 1.0;
  vec2 k = vec2(vAspect, 1.0);
  float far = 0.0;
  far = max(far, length((vec2(-1.0, -1.0) - vCenter) * k));
  far = max(far, length((vec2( 1.0, -1.0) - vCenter) * k));
  far = max(far, length((vec2(-1.0,  1.0) - vCenter) * k));
  far = max(far, length((vec2( 1.0,  1.0) - vCenter) * k));
  float r = openAt(x) * far;
  float d = length((ndc - vCenter) * k);
  float aa = fwidth(d);
  float outside = smoothstep(r - aa, r + aa, d);
  gl_FragColor = vec4(mix(col, vec3(0.006, 0.007, 0.009), outside), 1.0);
}
