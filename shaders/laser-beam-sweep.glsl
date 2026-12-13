// レーザーの走査(細い光の線がなぞる)をフラグメントシェーダーで照らす(GLSL)
// 着弾点の位置を cos の往復で決め、距離の減衰で光の点を出す。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// @harness geometry=boxes

//== vertex ==
varying vec3 vWorld;
varying vec3 vNormalW;

void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * world;
}

//== fragment ==
uniform float uTime;        // 秒
uniform float uLoop;            // @default 6
uniform float uAmp;             // @default 2.4
uniform float uAmbient;         // @default 0.08

varying vec3 vWorld;
varying vec3 vNormalW;

void main() {
  vec3 n = normalize(vNormalW);
  float tx = uAmp * cos(6.2831853 * uTime / uLoop);
  float ty = 1.1 + 0.45 * sin(12.566371 * uTime / uLoop);
  vec3 hit = vec3(tx, ty, -1.2);
  float d = length(vWorld - hit);
  float glow = exp(-d * d * 5.0);
  vec3 L = normalize(vec3(0.3, 0.8, 0.5));
  float ndl = max(dot(n, L), 0.0);
  vec3 col = vec3(0.82, 0.8, 0.76) * (uAmbient + 0.18 * ndl) + vec3(1.0, 0.22, 0.16) * glow * 1.8 + vec3(1.0, 0.9, 0.85) * exp(-d * d * 40.0);
  gl_FragColor = vec4(col, 1.0);
}
