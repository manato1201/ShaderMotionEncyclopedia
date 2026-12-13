// ジャイロの歳差(トルクで軸が回る)を頂点シェーダーで動かす(GLSL / インスタンス描画)
// 円盤は自転し、軸はトルクに直角な向きへ歳差で回る。Ω = τ / (I·ω)。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=sphere radius=0.07 instances=12

//== vertex ==
uniform float uTime; // 秒
uniform float uLoop; // @default 8
uniform float uCount; // @default 12
uniform float uArm; // @default 0.85

varying vec3 vNormalW;
varying float vFrac;

vec3 centerOf(float i, float t) {
  // 円盤の縁の点: 軸まわりの自転と、支点まわりの歳差を重ねる
  float spin = 12.5663706 * t + i / uCount * 6.2831853;
  vec3 local = vec3(uArm, cos(spin) * 0.36, sin(spin) * 0.36);
  float prec = 6.2831853 * t / uLoop;
  float cp = cos(prec), sp = sin(prec);
  return vec3(cp * local.x + sp * local.z, 1.35 + local.y, -sp * local.x + cp * local.z);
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
  vec3 base = mix(vec3(0.89, 0.87, 0.84), vec3(0.25, 0.85, 0.78), vFrac);
  gl_FragColor = vec4(base * (0.2 + 0.8 * ndl), 1.0);
}
