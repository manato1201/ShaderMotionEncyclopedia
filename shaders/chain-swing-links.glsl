// 鎖の揺れ(輪ごとの遅れ)を頂点シェーダーで動かす(GLSL / インスタンス描画)
// 輪ごとの角度 θ(k) = A·cos(ωt − 遅れ·k) を積み上げると、うねる鎖になる。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=sphere radius=0.07 instances=14

//== vertex ==
uniform float uTime; // 秒
uniform float uLoop; // @default 5
uniform float uCount; // @default 14
uniform float uAmp; // @default 0.4887
uniform float uLag; // @default 0.22
uniform float uStep; // @default 0.12

varying vec3 vNormalW;
varying float vFrac;

vec3 centerOf(float i, float t) {
  float w = 6.2831853 / uLoop;
  vec2 p = vec2(0.0);
  for (int k = 0; k < 14; k++) {
    if (float(k) > i) break;
    float theta = uAmp * cos(w * t - uLag * float(k));
    p += uStep * vec2(sin(theta), -cos(theta));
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
  vec3 base = mix(vec3(0.89, 0.87, 0.84), vec3(0.6, 0.55, 1.0), vFrac);
  gl_FragColor = vec4(base * (0.2 + 0.8 * ndl), 1.0);
}
