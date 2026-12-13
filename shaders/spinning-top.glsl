// 独楽の歳差(軸が回る)を頂点シェーダーで動かす(GLSL / インスタンス描画)
// 縁の点は自転で回り、軸は傾いたまま歳差で円を描く。二つの回転の重ね合わせ。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=sphere radius=0.07 instances=12

//== vertex ==
uniform float uTime; // 秒
uniform float uLoop; // @default 6
uniform float uCount; // @default 12
uniform float uTilt; // @default 0.3142

varying vec3 vNormalW;
varying float vFrac;

vec3 centerOf(float i, float t) {
  // 縁の点: 自転 3 回転/s で回り、軸は傾いたまま歳差 1 回転/ループ
  float spin = 6.2831853 * 3.0 * t + i / uCount * 6.2831853;
  vec3 local = vec3(cos(spin) * 0.34, 0.45, sin(spin) * 0.34);
  float ct = cos(uTilt), st = sin(uTilt);
  vec3 tilted = vec3(local.x, ct * local.y - st * local.z, st * local.y + ct * local.z);
  float prec = 6.2831853 * t / uLoop;
  float cp = cos(prec), sp = sin(prec);
  return vec3(cp * tilted.x + sp * tilted.z, 0.6 + tilted.y, -sp * tilted.x + cp * tilted.z);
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
