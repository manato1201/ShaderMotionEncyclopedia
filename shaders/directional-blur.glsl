// 方向ブラー
// 決めた方向に沿って 17 点を三角の重みで平均し、流れる筋を作る。
// 受け取る絵は線形の HDR(舞台の描画先)。uOn = 0 ではぼかしなし。

//== vertex ==
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}

//== fragment ==
uniform sampler2D tScene;  // 描いた絵(線形)
uniform vec2 uRes;  // 絵の画素数
uniform float uLengthPx;  // 筋の長さ(px)
uniform float uAngle;  // 方向(ラジアン)
uniform float uAmount;  // ぼかしの混ぜ具合
uniform float uOn;  // 比較用: 0 = ぼかしなし

varying vec2 vUv;


void main() {
  vec3 c = textureLod(tScene, vUv, 0.0).rgb;
  if (uOn > 0.5) {
    vec2 dir = vec2(cos(uAngle), sin(uAngle));
    vec2 stepUv = dir * (uLengthPx / uRes.x) / 16.0;
    vec3 sum = vec3(0.0);
    float wsum = 0.0;
    for (int i = -8; i <= 8; i++) {
      float fi = float(i);
      float w = 1.0 - abs(fi) / 9.0; // 中心ほど重い三角の重み
      sum += textureLod(tScene, vUv + stepUv * fi, 0.0).rgb * w;
      wsum += w;
    }
    c = mix(c, sum / max(wsum, 0.001), uAmount);
  }
  gl_FragColor = vec4(c, 1.0);
}

