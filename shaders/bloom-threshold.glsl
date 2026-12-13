// ブルーム(しきい値で明部を抜き、ぼかして加算する)
// 明るさがしきい値を超えた分だけを 8 方向×2 半径と中心の計 17 点の標本でぼかし、元の絵へ足す。
// ぼかしの半径は位相でわずかに変わり、時間で絵が変わる。
// 板(フルスクリーン quad)に貼る。tScene は描き終えた画面のテクスチャ。

//== vertex ==
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}

//== fragment ==
uniform sampler2D tScene;
uniform float uPhase;      // 位相(0..2π でループ)
uniform float uThreshold;  // 明部とみなす明るさ
uniform float uRadius;     // ぼかしの半径(UV)
uniform float uStrength;   // 足す強さ
uniform float uOn;         // 比較用: 0 = なし

varying vec2 vUv;

vec3 bright(vec2 uv) {
  return max(texture2D(tScene, uv).rgb - uThreshold, 0.0);
}

void main() {
  vec3 col = texture2D(tScene, vUv).rgb;
  float r = uRadius * (1.0 + 0.15 * sin(uPhase));
  vec3 blur = bright(vUv);
  for (int i = 0; i < 8; i++) {
    float a = float(i) * 0.7853982;  // 45 度ずつ
    blur += bright(vUv + vec2(cos(a), sin(a) * 1.6) * r);  // 縦横比 1.6 の板で円になるよう縦を伸ばす
    blur += bright(vUv + vec2(cos(a), sin(a) * 1.6) * r * 2.2);
  }
  blur /= 17.0;
  col += blur * uStrength * uOn;
  gl_FragColor = vec4(col, 1.0);
}
