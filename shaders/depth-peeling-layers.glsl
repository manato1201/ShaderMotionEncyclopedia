// 層を剥がして前後を見せるをシェーダーで再現する(GLSL)
// 重なった半透明の層を奥行き方向へ引き離すと、どの層が手前でどれが奥かが分解図のように読める。重なったままでは混ざる色も、剥がすと一枚ずつ確かめられる。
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
  float layer = floor(clamp(-world.z / 1.8, 0.0, 5.0));
  world.z -= layer * 0.85 * cyc;
  world.x += (layer - 2.0) * 0.35 * cyc;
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
uniform vec3 uBase;           // @default 0.6,0.55,1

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
  col = mix(vec3(0.25, 0.85, 0.78), vec3(1.0, 0.69, 0.34), dt) * (0.3 + 0.7 * ndl);
  gl_FragColor = vec4(col, 1.0);
}
