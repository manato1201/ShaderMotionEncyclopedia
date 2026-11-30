// 網点・ディザ(4×4 の Bayer 行列で 2 値にする。画面効果)
// 描いた絵を受け取り、画素(uCell 画素ずつの粗い升目)ごとに明るさを測って、4×4 の表のしきい値と比べる。
// しきい値が升目ごとに少しずつ違うので、白と黒だけでも、離れて見ると中間の明るさに見える(印刷の網点の考え方)。
// 受け取る絵は線形の HDR(舞台の描画先)。明るさは 1 − exp(−露出 × 輝度) で 0..1 に収め、表示の明るさ(γ 2.2)で比べる。
// Three.js の ShaderMaterial 用(絵を貼る板に当てる)。uv・position・modelViewMatrix・projectionMatrix は Three.js が渡す。

//== vertex ==
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}

//== fragment ==
uniform sampler2D tScene;   // 描いた絵(線形)
uniform vec2 uRes;          // 絵の画素数
uniform float uCell;        // 升目の大きさ(画素)
uniform float uLevels;      // 階調の数(2 = 白黒)
uniform float uExposure;    // 明るさを 0..1 に収める露出
uniform float uDitherOn;    // 比較用: 0 = なめらかな階調 / 1 = Bayer で量子化
uniform vec3 uPaper;        // 紙の色(線形)
uniform vec3 uInk;          // インクの色(線形)

varying vec2 vUv;

// 4×4 の Bayer 行列(0..15)。隣り合う升目のしきい値がなるべく離れるように並んでいる
const float BAYER[16] = float[16](
   0.0,  8.0,  2.0, 10.0,
  12.0,  4.0, 14.0,  6.0,
   3.0, 11.0,  1.0,  9.0,
  15.0,  7.0, 13.0,  5.0);

void main() {
  vec2 cells = uRes / max(uCell, 1.0);
  vec2 cell = floor(vUv * cells);
  vec2 uv = (cell + 0.5) / cells;                     // 升目の中心で絵を読む
  vec3 c = texture2D(tScene, uv).rgb;
  float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
  float l = pow(1.0 - exp(-lum * uExposure), 1.0 / 2.2);   // 0..1 の表示の明るさ

  float v;
  if (uDitherOn > 0.5) {
    int idx = int(mod(cell.x, 4.0)) + int(mod(cell.y, 4.0)) * 4;
    float threshold = (BAYER[idx] + 0.5) / 16.0;      // 0..1 のしきい値
    float n = max(uLevels - 1.0, 1.0);
    v = floor(l * n + threshold) / n;                 // しきい値を足して切り捨てる(2 値なら l > 1 − しきい値 で白)
  } else {
    v = l;
  }
  v = clamp(v, 0.0, 1.0);
  gl_FragColor = vec4(mix(uInk, uPaper, v), 1.0);
}
