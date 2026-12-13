// ゴボの模様光(型板の影を回す)をフラグメントシェーダーで照らす(GLSL)
// 極座標で花びらの模様を作り、回転角を時間で進めて模様を回す。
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
uniform float uLoop;            // @default 8
uniform float uAmbient;         // @default 0.07

varying vec3 vWorld;
varying vec3 vNormalW;

void main() {
  vec3 n = normalize(vNormalW);
  float rot = 3.1415927 * uTime / uLoop;
  float dx = vWorld.x;
  float dz = vWorld.z + 0.4;
  float r = sqrt(dx * dx + dz * dz);
  float ang = atan(dz, dx) + rot;
  float petal = 0.5 + 0.5 * sin(ang * 6.0);
  float ring = smoothstep(0.25, 0.75, petal) * (1.0 - smoothstep(1.5, 2.3, r)) * smoothstep(0.05, 0.45, r);
  float pattern = ring; // 中心は円盤の影で暗い
  vec3 L = normalize(vec3(0.0, 1.0, 0.25));
  float ndl = max(dot(n, L), 0.0);
  vec3 col = vec3(0.85, 0.83, 0.79) * (uAmbient + pattern * (0.3 + 0.7 * ndl) * 1.6) + vec3(0.07, 0.04, 0.01) * pattern;
  gl_FragColor = vec4(col, 1.0);
}
