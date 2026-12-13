// セピア調(画面効果)
// 色をいったん明るさに直し、茶色寄りの配合で組み直して古い写真のような色調にする。明暗の階調はそのまま残るので、形は読み取れたまま時代の雰囲気だけが付く。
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
uniform float uAmount;   // セピアの混ぜ具合
uniform float uExposure;   // 露出
uniform float uOn;          // 比較用: 0 = 効果なし

varying vec2 vUv;

vec3 acesCurve(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}
// 線形 HDR の絵を表示色(0..1)へ。色の操作は表示色で行う
vec3 toDisplay(vec3 c) {
  return pow(acesCurve(max(c, vec3(0.0)) * uExposure), vec3(1.0 / 2.2));
}
// 表示色を線形 HDR へ戻す(ACES の逆関数 + γ)。板は線形の舞台に置かれるため
vec3 fromDisplay(vec3 s) {
  vec3 z = pow(clamp(s, 0.0, 1.0), vec3(2.2));
  vec3 a = vec3(2.51) - 2.43 * z;
  vec3 b = vec3(0.03) - 0.59 * z;
  return ((-b + sqrt(max(b * b + 0.56 * a * z, vec3(0.0)))) / (2.0 * a)) / uExposure;
}
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

void main() {
  vec3 c = textureLod(tScene, vUv, 0.0).rgb;
  if (uOn > 0.5) {
    vec3 s = toDisplay(c);
    vec3 sepia = vec3(
      dot(s, vec3(0.393, 0.769, 0.189)),
      dot(s, vec3(0.349, 0.686, 0.168)),
      dot(s, vec3(0.272, 0.534, 0.131)));
    s = clamp(mix(s, sepia, uAmount), 0.0, 1.0);
    c = fromDisplay(s);
  }
  gl_FragColor = vec4(c, 1.0);
}
