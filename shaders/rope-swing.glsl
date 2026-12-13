// ロープの揺れ(先が遅れる)を頂点シェーダーで動かす(GLSL / インスタンス描画)
// 区間ごとの角度 θ(s) = A·cos(ωt − 遅れ·s) を積み上げると、しなるロープになる。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=sphere radius=0.05 instances=17

//== vertex ==
uniform float uTime; // 秒
uniform float uLoop; // @default 4
uniform float uCount; // @default 17
uniform float uLength; // @default 1.8
uniform float uAmp; // @default 0.5585
uniform float uLag; // @default 0.9

varying vec3 vNormalW;
varying float vFrac;

vec3 centerOf(float i, float t) {
  float s = i / (uCount - 1.0);
  float w = 6.2831853 / uLoop;
  vec2 p = vec2(0.0);
  float n = 24.0;
  float ds = uLength * s / n;
  for (int k = 0; k < 24; k++) {
    float u = (float(k) + 0.5) / n * s;
    float theta = uAmp * cos(w * t - uLag * u);
    p += ds * vec2(sin(theta), -cos(theta));
  }
  return vec3(p.x, 2.35 + p.y, 0.0);
}

void main() {
  float i = float(gl_InstanceID);
  vec3 center = centerOf(i, uTime);
  vNormalW = normal;
  vFrac = i / max(uCount - 1.0, 1.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(center + position, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vFrac;

void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = mix(vec3(0.89, 0.87, 0.84), vec3(1.0, 0.69, 0.34), vFrac);
  gl_FragColor = vec4(base * (0.2 + 0.8 * ndl), 1.0);
}
