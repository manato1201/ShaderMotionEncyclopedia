// ソーベル輪郭検出(画面効果)
// 左右と上下の明るさの差を重み付きで測り、差の大きい所を輪郭として白く出す。平らな面は黒く沈み、形の境目だけが線になって浮かぶ。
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
uniform vec2 uRes;          // 絵の画素数
uniform float uGain;   // 輪郭の強さ
uniform float uBaseMix;   // 元の絵の混ぜ具合
uniform float uOn;          // 比較用: 0 = 効果なし

varying vec2 vUv;

vec3 acesCurve(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}
// 線形 HDR の絵を表示色(0..1)へ。色の操作は表示色で行う
vec3 toDisplay(vec3 c) {
  return pow(acesCurve(max(c, vec3(0.0)) * 1.0), vec3(1.0 / 2.2));
}
// 表示色を線形 HDR へ戻す(ACES の逆関数 + γ)。板は線形の舞台に置かれるため
vec3 fromDisplay(vec3 s) {
  vec3 z = pow(clamp(s, 0.0, 1.0), vec3(2.2));
  vec3 a = vec3(2.51) - 2.43 * z;
  vec3 b = vec3(0.03) - 0.59 * z;
  return ((-b + sqrt(max(b * b + 0.56 * a * z, vec3(0.0)))) / (2.0 * a)) / 1.0;
}
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

float displayLuma(vec2 uv) {
  return luma(toDisplay(textureLod(tScene, uv, 0.0).rgb));
}

void main() {
  vec3 c = textureLod(tScene, vUv, 0.0).rgb;
  if (uOn > 0.5) {
    vec2 px = 1.0 / uRes;
    float tl = displayLuma(vUv + vec2(-px.x, px.y));
    float tc = displayLuma(vUv + vec2(0.0, px.y));
    float tr = displayLuma(vUv + vec2(px.x, px.y));
    float ml = displayLuma(vUv + vec2(-px.x, 0.0));
    float mr = displayLuma(vUv + vec2(px.x, 0.0));
    float bl = displayLuma(vUv + vec2(-px.x, -px.y));
    float bc = displayLuma(vUv + vec2(0.0, -px.y));
    float br = displayLuma(vUv + vec2(px.x, -px.y));
    float gx = (tr + 2.0 * mr + br) - (tl + 2.0 * ml + bl);
    float gy = (tl + 2.0 * tc + tr) - (bl + 2.0 * bc + br);
    float edge = clamp(sqrt(gx * gx + gy * gy) * uGain, 0.0, 1.0);
    vec3 s = clamp(toDisplay(c) * uBaseMix + vec3(edge), 0.0, 1.0);
    c = fromDisplay(s);
  }
  gl_FragColor = vec4(c, 1.0);
}
