// ズームブラー(画面効果)
// 露光中にズームしたような、中心から放射状に伸びるぼかし。
// 各画素から中心へ向かう線分上の点を 24 回平均する。中心に近いほどぼけず、端ほど強く伸びる。
// uOn = 0 では元の絵そのまま(比較用)。強さ uStrength はデモ側で脈打たせる。
// Three.js の ShaderMaterial 用(絵を貼る板に当てる)。uv・position と行列は Three.js が渡す。

//== vertex ==
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}

//== fragment ==
uniform sampler2D tScene;   // 描いた絵(線形)
uniform vec2 uCenter;       // ズームの中心(uv)
uniform float uStrength;    // ぼかしの長さ(uv 単位の最大移動量)
uniform float uOn;          // 比較用: 0 = 効果なし
varying vec2 vUv;
void main() {
  vec3 c = textureLod(tScene, vUv, 0.0).rgb;
  if (uOn > 0.5) {
    vec2 dir = vUv - uCenter;
    vec3 sum = vec3(0.0);
    const int SAMPLES = 24;
    for (int i = 0; i < SAMPLES; i++) {
      float f = float(i) / float(SAMPLES - 1);       // 0..1
      vec2 uv = vUv - dir * uStrength * f;           // 中心へ寄せながら読む
      sum += textureLod(tScene, uv, 0.0).rgb;
    }
    c = sum / float(SAMPLES);
  }
  gl_FragColor = vec4(c, 1.0);
}
