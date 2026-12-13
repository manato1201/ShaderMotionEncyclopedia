// 周辺減光(中心からの距離で、画面の縁を滑らかに落とす)
// 横方向を少し伸ばして距離を測り、四隅で強く落ちる楕円形にする。smoothstep で境界を見えなくする。
// 強さは位相でわずかに呼吸し、時間で絵が変わる。
// 板(フルスクリーン quad)に貼る。tScene は描き終えた画面のテクスチャ。

//== vertex ==
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}

//== fragment ==
uniform sampler2D tScene;
uniform float uPhase;     // 位相(0..2π でループ)
uniform float uRadius;    // 減光が始まる距離
uniform float uSoft;      // 境界の柔らかさ
uniform float uStrength;  // 縁での暗さ(0..1)
uniform float uOn;        // 比較用: 0 = なし

varying vec2 vUv;

void main() {
  vec3 col = texture2D(tScene, vUv).rgb;
  vec2 d = (vUv - 0.5) * vec2(1.25, 1.0);   // 横を伸ばし、四隅で強く落ちる楕円形に
  float f = smoothstep(uRadius, uRadius + uSoft, length(d));
  float strength = uStrength * (0.9 + 0.1 * sin(uPhase)) * uOn;
  col *= 1.0 - strength * f;
  gl_FragColor = vec4(col, 1.0);
}
