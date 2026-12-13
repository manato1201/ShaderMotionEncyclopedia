// アンシャープマスク(輪郭の強調)(画面効果)
// 元の絵からぼかした絵を引いて輪郭の成分だけを取り出し、それを元の絵へ足し戻す。細部そのものは増えないが、縁の明暗の差が広がってくっきり見える。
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
uniform vec2 uRes;          // 絵の画素数
uniform float uAmount;   // 強調の強さ
uniform float uRadiusPx;   // ぼかしの半径
uniform float uOn;          // 比較用: 0 = 効果なし

varying vec2 vUv;

void main() {
  vec3 c = textureLod(tScene, vUv, 0.0).rgb;
  if (uOn > 0.5) {
    vec2 px = uRadiusPx / uRes;
    vec3 blur = vec3(0.0);
    for (int y = -1; y <= 1; y++) {
      for (int x = -1; x <= 1; x++) {
        float w = (x == 0 && y == 0) ? 4.0 : (x == 0 || y == 0) ? 2.0 : 1.0;
        blur += w * textureLod(tScene, vUv + vec2(float(x), float(y)) * px, 0.0).rgb;
      }
    }
    blur /= 16.0;
    c = max(c + uAmount * (c - blur), vec3(0.0));
  }
  gl_FragColor = vec4(c, 1.0);
}
