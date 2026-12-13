// フィルムの粒子
// 画素ごとの乱数を毎コマ変えて足す。暗い所ほど強くすると、フィルムの粒らしく見える。
// 板(フルスクリーン quad)に貼る。tScene は描き終えた画面のテクスチャ。

//== vertex ==
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}

//== fragment ==
uniform sampler2D tScene;
uniform float uTime;    // 秒。コマ番号に直して乱数の種にする
uniform float uAmount;  // 粒の強さ
uniform float uFps;     // 1 秒あたりのコマ数
uniform float uLoop;    // ループ秒数(コマ番号をここで巻き戻す)
uniform float uOn;      // 比較用: 0 = なし

varying vec2 vUv;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec3 col = texture2D(tScene, vUv).rgb;
  float frame = mod(floor(uTime * uFps), uFps * uLoop); // コマごとに種を変え、ループで戻す
  float n = hash(vUv * vec2(1920.0, 1080.0) + frame * 17.17) - 0.5;
  float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
  float dark = 1.0 - clamp(luma, 0.0, 1.0);   // 暗部ほど目立たせる
  col += n * uAmount * (0.35 + 0.65 * dark) * uOn;
  gl_FragColor = vec4(col, 1.0);
}
