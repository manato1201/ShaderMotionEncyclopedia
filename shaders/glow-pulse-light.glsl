// 発光の脈動(呼吸する光)をフラグメントシェーダーで照らす(GLSL)
// cos の脈動を光の強さにし、発光体の中心からの距離で反射を落とす。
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
uniform float uLoop;            // @default 5
uniform vec3 uOrbPos;           // @default 0,1.35,-0.3
uniform float uAmbient;         // @default 0.07

varying vec3 vWorld;
varying vec3 vNormalW;

void main() {
  vec3 n = normalize(vNormalW);
  float level = 0.775 + 0.225 * cos(6.2831853 * uTime / uLoop);
  vec3 toP = vWorld - uOrbPos;
  float dist = length(toP);
  float att = 1.0 / (1.0 + 0.22 * dist * dist);
  float ndl = max(dot(n, -toP / max(dist, 0.001)), 0.0);
  vec3 glow = vec3(0.35, 0.85, 0.78);
  vec3 col = vec3(0.82, 0.8, 0.76) * uAmbient + glow * level * att * (0.3 + 0.7 * ndl) * 1.7;
  gl_FragColor = vec4(col, 1.0);
}
