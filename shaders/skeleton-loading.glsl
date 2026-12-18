// スケルトンローディングのシマー(GLSL)
// 灰色のバーの上を、光の帯が左から右へ流れる。帯の位置は uTime から決める(1.2 秒/周、
// ループ 6 秒で 5 周して一致)。uAlpha で内容への切り替えに合わせて消える。
// @harness geometry=boxes
// Three.js の ShaderMaterial 用。position・uv と行列は Three.js が渡す。

//== vertex ==
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}

//== fragment ==
uniform float uTime;     // 秒
uniform float uAlpha;    // @default 1
uniform vec3 uBase;      // @default 0.23, 0.25, 0.29
uniform vec3 uShine;     // @default 0.55, 0.60, 0.66
varying vec2 vUv;
void main() {
  float sweep = fract(uTime / 1.2);
  float band = exp(-pow((vUv.x - sweep) * 3.2, 2.0));
  vec3 col = mix(uBase, uShine, band * 0.85);
  gl_FragColor = vec4(col, uAlpha);
}
