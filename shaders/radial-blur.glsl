// 放射状のぼかし(画面効果。中心から外へ流れる勢い)
// 画素ごとに「中心へ向かう向き」に沿って何点か絵を読み、平均する。中心から遠い画素ほど読む幅が長くなるので、
// 中心は鮮明なまま、外側ほど放射状に流れる。前へ突っ込む速さ・衝撃の表現に使う。
// 受け取る絵は線形の HDR(舞台の描画先)。読む位置は 中心 + (uv − 中心) × (1 − 強さ × i / (数 − 1))。
// Three.js の ShaderMaterial 用(絵を貼る板に当てる)。uv・position・modelViewMatrix・projectionMatrix は Three.js が渡す。

//== vertex ==
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}

//== fragment ==
uniform sampler2D tScene;   // 描いた絵(線形)
uniform vec2 uCenter;       // ぼかしの中心(uv)
uniform float uStrength;    // 読む幅(中心までの距離に対する割合)
uniform float uSamples;     // 読む点の数(2..32)
uniform float uBlurOn;      // 比較用: 0 = ぼかしなし

varying vec2 vUv;

void main() {
  vec3 c;
  if (uBlurOn > 0.5 && uStrength > 0.0) {
    float n = clamp(uSamples, 2.0, 32.0);
    vec2 toCenter = uCenter - vUv;
    vec3 sum = vec3(0.0);
    for (int i = 0; i < 32; i++) {
      if (float(i) >= n) break;
      float k = float(i) / (n - 1.0);
      sum += textureLod(tScene, vUv + toCenter * uStrength * k, 0.0).rgb;   // ループの中は勾配を使わない読み方
    }
    c = sum / n;
  } else {
    c = textureLod(tScene, vUv, 0.0).rgb;
  }
  gl_FragColor = vec4(c, 1.0);
}
