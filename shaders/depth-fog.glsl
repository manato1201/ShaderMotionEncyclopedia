// 深度フォグ
// 深度テクスチャからカメラ前方への深度を出し、指数で霧の濃さを決めて霧の色へ寄せる。
// 板(フルスクリーン quad)に貼る。tScene は色、tDepth は深度のテクスチャ。

//== vertex ==
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}

//== fragment ==
uniform sampler2D tScene;
uniform sampler2D tDepth;
uniform float uNear;     // 内側カメラの near
uniform float uFar;      // 内側カメラの far
uniform float uDensity;  // 霧の濃さ(距離あたり)
uniform vec3 uFogColor;  // 霧の色
uniform float uOn;       // 比較用: 0 = 霧なし

varying vec2 vUv;

float linearDepth(vec2 uv) {
  float d = texture2D(tDepth, uv).x;
  float z = d * 2.0 - 1.0;
  return 2.0 * uNear * uFar / (uFar + uNear - z * (uFar - uNear));
}

void main() {
  vec3 col = texture2D(tScene, vUv).rgb;
  float dist = linearDepth(vUv);
  float fog = 1.0 - exp(-uDensity * dist);   // 遠いほど 1 に近づく
  vec3 fogged = mix(col, uFogColor, clamp(fog, 0.0, 1.0));
  gl_FragColor = vec4(mix(col, fogged, uOn), 1.0);
}
