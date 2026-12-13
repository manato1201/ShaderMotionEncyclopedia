// モザイク(座標を升目へ丸めて、その中心の色を読む)
// 升目の数は位相で増減し、解像度が上下する。縦は画面の縦横比に合わせて正方形にする。
// 板(フルスクリーン quad)に貼る。tScene は描き終えた画面のテクスチャ。

//== vertex ==
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}

//== fragment ==
uniform sampler2D tScene;
uniform float uPhase;   // 位相(0..2π でループ)
uniform float uCells;   // 横方向の升目数(中心値)
uniform float uOn;      // 比較用: 0 = なし

varying vec2 vUv;

void main() {
  float cells = uCells * (1.0 + 0.25 * sin(uPhase));  // 42..70 升(中心 56)
  vec2 grid = vec2(cells, cells * 0.625);
  vec2 uv = (floor(vUv * grid) + 0.5) / grid;           // 升目の中心
  vec3 col = texture2D(tScene, mix(vUv, uv, uOn)).rgb;
  gl_FragColor = vec4(col, 1.0);
}
