// ボックスぼかし(均等な平均)(画面効果)
// 画素の周りの四角い範囲を、重みの差なくそのまま平均する。作りは単純で速いが、範囲の形が残るため、強い光の周りでは四角いにじみが見えることがある。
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
uniform float uRadiusPx;   // 平均する半径
uniform float uAmount;   // ぼかしの混ぜ具合
uniform float uOn;          // 比較用: 0 = 効果なし

varying vec2 vUv;

void main() {
  vec3 c = textureLod(tScene, vUv, 0.0).rgb;
  if (uOn > 0.5) {
    vec2 px = 1.0 / uRes;
    vec3 sum = vec3(0.0);
    float n = 0.0;
    for (int y = -6; y <= 6; y++) {
      for (int x = -6; x <= 6; x++) {
        if (float(abs(x)) > uRadiusPx || float(abs(y)) > uRadiusPx) continue;
        sum += textureLod(tScene, vUv + vec2(float(x), float(y)) * px, 0.0).rgb;
        n += 1.0;
      }
    }
    c = mix(c, sum / max(n, 1.0), uAmount);
  }
  gl_FragColor = vec4(c, 1.0);
}
