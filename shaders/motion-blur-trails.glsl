// モーションブラー(動きの尾)(画面効果)
// 速く動く物の進む向きと反対側に沿って絵を何点か読み、平均して尾を引かせる。このデモは画面全体に同じ向きの尾を引く簡易版で、止まっている背景も一緒に流れる(物ごとの速度は使っていない)。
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
uniform float uLength;   // 尾の長さ
uniform float uSamples;   // 読む点の数
uniform vec2 uDir;   // 進む向き(uv)
uniform float uVelocity;   // 速さ -1..1(符号は向き)
uniform float uOn;          // 比較用: 0 = 効果なし

varying vec2 vUv;

void main() {
  vec3 c;
  if (uOn > 0.5 && abs(uVelocity) > 0.01) {
    float n = clamp(uSamples, 2.0, 24.0);
    vec2 trail = -uDir * uLength * abs(uVelocity);
    vec3 sum = vec3(0.0);
    for (int i = 0; i < 24; i++) {
      if (float(i) >= n) break;
      float k = float(i) / (n - 1.0);
      sum += textureLod(tScene, vUv + trail * k, 0.0).rgb;
    }
    c = sum / n;
  } else {
    c = textureLod(tScene, vUv, 0.0).rgb;
  }
  gl_FragColor = vec4(c, 1.0);
}
