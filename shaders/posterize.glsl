// ポスタライズ(階調を減らす)
// 色を決まった段数へ丸める。なめらかなグラデーションが、段の境目で切れた面になる。
// 板(フルスクリーン quad)に貼る。tScene は描き終えた画面のテクスチャ。

//== vertex ==
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}

//== fragment ==
uniform sampler2D tScene;
uniform float uSteps;  // 段数(4 なら 0, 1/3, 2/3, 1 の 4 段階)
uniform float uOn;     // 比較用: 0 = なめらかなまま

varying vec2 vUv;

void main() {
  vec3 col = texture2D(tScene, vUv).rgb;
  float n = max(uSteps - 1.0, 1.0);
  vec3 stepped = floor(col * n + 0.5) / n;   // 近い段へ丸める
  gl_FragColor = vec4(mix(col, stepped, uOn), 1.0);
}
