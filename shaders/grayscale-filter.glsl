// グレースケール
// 描いた絵の色から Rec.709 の輝度係数で明るさだけを取り出し、色味を捨てる。
// 受け取る絵は線形の HDR(舞台の描画先)。uOn = 0 ではカラーのまま。

//== vertex ==
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}

//== fragment ==
uniform sampler2D tScene;  // 描いた絵(線形)
uniform vec2 uRes;  // 絵の画素数
uniform float uAmount;  // 白黒の混ぜ具合
uniform float uContrast;  // コントラスト
uniform float uOn;  // 比較用: 0 = カラーのまま

varying vec2 vUv;


void main() {
  vec3 c = textureLod(tScene, vUv, 0.0).rgb;
  // Rec.709 の輝度係数で明るさだけを取り出す
  float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
  vec3 gray = vec3(luma);
  gray = (gray - 0.5) * uContrast + 0.5;
  vec3 col = mix(c, gray, uAmount * uOn);
  gl_FragColor = vec4(col, 1.0);
}

