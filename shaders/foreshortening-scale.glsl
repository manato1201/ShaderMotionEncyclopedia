// 短縮(向きで見かけの長さが縮む)をシェーダーで再現する(GLSL)
// 長い物が視線の向きへ倒れると、画面上の長さは角度のコサインで縮む。実寸は変わらないのに短く見えるので、向きそのものが奥行きの手がかりになる。
// uTime でカメラの横揺れ(世界を横へずらす)と往復の位相 cyc が進み、絵が変わる。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;          // 秒
uniform float uLoop;          // @default 8

varying vec3 vNormalW;
varying vec3 vWorld;
varying float vDepth;
varying float vIndex;
varying float vCycle;

void main() {
  float cyc = 0.5 - 0.5 * cos(6.2831853 * uTime / uLoop);
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vec3 world = wp.xyz;
  float idx = clamp(-world.z / 1.7, 0.0, 6.0);
  world.x *= mix(1.0, 0.37, cyc);
  world.x += 0.35 * cos(6.2831853 * uTime / uLoop);   // カメラの横揺れの代わり
  vec4 viewPos = viewMatrix * vec4(world, 1.0);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vWorld = world;
  vDepth = -viewPos.z;
  vIndex = idx;
  vCycle = cyc;
  gl_Position = projectionMatrix * viewPos;
}

//== fragment ==
uniform vec3 uBase;           // @default 1,0.69,0.34

varying vec3 vNormalW;
varying vec3 vWorld;
varying float vDepth;
varying float vIndex;
varying float vCycle;

void main() {
  float cyc = vCycle;
  float dt = clamp((vDepth - 6.0) / 11.0, 0.0, 1.0);   // 奥行きの割合 0..1
  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 col = uBase * (0.22 + 0.78 * ndl);
  col *= 0.75 + 0.25 * (1.0 - dt);
  gl_FragColor = vec4(col, 1.0);
}
