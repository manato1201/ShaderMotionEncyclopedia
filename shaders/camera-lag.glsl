// カメラの遅延追従(GLSL / インスタンス描画)
// 背景の柱 18 本を頂点シェーダーで置き、カメラの遅れぶん見かけの位置をずらす。
// 被写体の往復とカメラの遅れ(位相 0.55 rad・振幅比 0.82)は Three.js 版と同じ計算。
// @harness geometry=sphere radius=0.09 instances=18

//== vertex ==
uniform float uTime;    // 秒
uniform float uLoop;    // @default 8
uniform float uOn;      // @default 1
varying vec3 vNormalW;
varying float vLag;
const float TAU = 6.28318530718;

void main() {
  float i = float(gl_InstanceID);
  float a = fract(uTime / uLoop) * TAU;
  float subjectX = sin(a) * 2.6;
  float cameraX = uOn > 0.5 ? sin(a - 0.55) * 2.6 * 0.82 : subjectX;
  float col = mod(i, 9.0);
  float row = floor(i / 9.0);
  // 柱はワールドに固定。カメラが動くぶん、見かけは逆へずれる
  vec3 center = vec3(-6.0 + col * 1.5 - cameraX,
                     0.6 + row * 1.8,
                     -2.6 - row * 1.2);
  vLag = subjectX - cameraX;
  vNormalW = normal;
  gl_Position = projectionMatrix * viewMatrix * vec4(center + position, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vLag;
void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = mix(vec3(0.55, 0.58, 0.62), vec3(1.0, 0.7, 0.4), clamp(abs(vLag), 0.0, 1.0));
  gl_FragColor = vec4(base * (0.35 + 0.85 * ndl), 1.0);
}
