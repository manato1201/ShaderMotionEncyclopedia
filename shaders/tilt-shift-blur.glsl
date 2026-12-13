// チルトシフト(ミニチュア風ぼかし)(画面効果)
// 画面の横一帯だけをくっきり残し、その上下を離れるほど強くぼかす。実物でも模型を近づいて撮ったように見え、街や風景が小さな模型のように感じられる。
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
uniform float uFocusY;   // くっきりする帯の位置
uniform float uBand;   // 帯の半分の幅
uniform float uBlurPx;   // 最大のぼけ
uniform float uOn;          // 比較用: 0 = 効果なし

varying vec2 vUv;

void main() {
  vec3 c = textureLod(tScene, vUv, 0.0).rgb;
  if (uOn > 0.5) {
    float k = smoothstep(uBand, uBand + 0.25, abs(vUv.y - uFocusY));
    if (k > 0.001) {
      vec2 px = (uBlurPx * k * 0.5) / uRes;
      vec3 sum = vec3(0.0);
      float wsum = 0.0;
      for (int y = -2; y <= 2; y++) {
        for (int x = -2; x <= 2; x++) {
          float w = exp(-float(x * x + y * y) / (2.0 * 1.2 * 1.2));
          sum += w * textureLod(tScene, vUv + vec2(float(x), float(y)) * px, 0.0).rgb;
          wsum += w;
        }
      }
      c = mix(c, sum / wsum, k);
    }
  }
  gl_FragColor = vec4(c, 1.0);
}
