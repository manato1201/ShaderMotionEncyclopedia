// カラーグレーディング(LUT)(画面効果)
// 赤・緑・青の組み合わせごとに、仕上がりの色を表に焼き付けておき、画素の色で表を引く。影は青緑へ、明るい所は暖色へ寄せるような複雑な色調も、表を替えるだけで切り替えられる。
// 受け取る絵は線形の HDR(舞台の描画先)。Three.js の ShaderMaterial 用(絵を貼る板に当てる)。
// uv・position・modelViewMatrix・projectionMatrix は Three.js が渡す。

//== vertex ==
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}

//== fragment ==
uniform sampler2D tScene;   // 描いた絵(線形)
uniform float uAmount;   // LUT の効き
uniform float uExposure;   // 露出
uniform sampler2D tLut;   // 色の表(256×16)
uniform float uLutSize;   // 表の一辺 16
uniform float uOn;          // 比較用: 0 = 効果なし

varying vec2 vUv;

vec3 acesCurve(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}
// 線形 HDR の絵を表示色(0..1)へ。色の操作は表示色で行う
vec3 toDisplay(vec3 c) {
  return pow(acesCurve(max(c, vec3(0.0)) * uExposure), vec3(1.0 / 2.2));
}
// 表示色を線形 HDR へ戻す(ACES の逆関数 + γ)。板は線形の舞台に置かれるため
vec3 fromDisplay(vec3 s) {
  vec3 z = pow(clamp(s, 0.0, 1.0), vec3(2.2));
  vec3 a = vec3(2.51) - 2.43 * z;
  vec3 b = vec3(0.03) - 0.59 * z;
  return ((-b + sqrt(max(b * b + 0.56 * a * z, vec3(0.0)))) / (2.0 * a)) / uExposure;
}
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

vec3 sampleLut(vec3 s) {
  float n = uLutSize;
  float slice = clamp(s.b, 0.0, 1.0) * (n - 1.0);
  float s0 = floor(slice);
  float s1 = min(s0 + 1.0, n - 1.0);
  float f = slice - s0;
  vec2 rg = (clamp(s.rg, 0.0, 1.0) * (n - 1.0) + 0.5) / vec2(n * n, n);
  vec3 a = textureLod(tLut, rg + vec2(s0 / n, 0.0), 0.0).rgb;
  vec3 b = textureLod(tLut, rg + vec2(s1 / n, 0.0), 0.0).rgb;
  return mix(a, b, f);
}

void main() {
  vec3 c = textureLod(tScene, vUv, 0.0).rgb;
  if (uOn > 0.5) {
    vec3 s = toDisplay(c);
    s = mix(s, sampleLut(s), uAmount);
    c = fromDisplay(s);
  }
  gl_FragColor = vec4(c, 1.0);
}
