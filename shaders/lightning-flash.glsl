// 稲光の閃光(短い二重の発光)をフラグメントシェーダーで照らす(GLSL)
// 主閃光と副閃光の指数減衰を明るさにし、閃光の方向からの拡散で影の向きを出す。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// @harness geometry=boxes allow=dark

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
uniform float uAmbient;         // @default 0.08

varying vec3 vWorld;
varying vec3 vNormalW;

void main() {
  vec3 n = normalize(vNormalW);
  float ph = uTime - uLoop * floor(uTime / uLoop);
  float flash = exp(-8.0 * abs(ph - 1.0)) + 0.55 * exp(-14.0 * abs(ph - 1.09));
  flash += exp(-8.0 * abs(ph - 3.0)) + 0.55 * exp(-14.0 * abs(ph - 3.09));
  flash += 0.8 * exp(-8.0 * abs(ph - 4.6)) + 0.44 * exp(-14.0 * abs(ph - 4.69));
  vec3 L = normalize(vec3(-0.55, 0.75, -0.35));
  float ndl = max(dot(n, L), 0.0);
  float fall = 1.0 / (1.0 + 0.06 * (vWorld.x * vWorld.x + vWorld.z * vWorld.z));
  vec3 col = vec3(0.55, 0.6, 0.7) * uAmbient + vec3(0.75, 0.82, 1.0) * flash * (0.25 + 0.75 * ndl) * fall * 1.5;
  gl_FragColor = vec4(col, 1.0);
}
