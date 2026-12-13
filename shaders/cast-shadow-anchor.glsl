// 伸びる影が足元を留めるをシェーダーで再現する(GLSL)
// 斜めの光で伸びる影は、物の真下の地面の一点から始まる。影の根元が接地の位置を留めるので、浮いた物でも地面のどこにいるかが読める。
// uTime でカメラの横揺れ(世界を横へずらす)と往復の位相 cyc が進み、絵が変わる。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// @harness geometry=sphere radius=0.36 instances=1

//== vertex ==
uniform float uTime;          // 秒
uniform float uLoop;          // @default 8
uniform float uSpacing;       // @default 1.7

varying vec3 vNormalW;
varying vec3 vWorld;
varying float vDepth;
varying float vIndex;
varying float vCycle;

void main() {
  float idx = float(gl_InstanceID);
  float cyc = 0.5 - 0.5 * cos(6.2831853 * uTime / uLoop);
  vec3 center = vec3(mod(idx, 2.0) < 0.5 ? -0.75 : 0.75, 0.55, -idx * uSpacing);
  float scale = 1.0;
  center = vec3(1.55 * cos(6.2831853 * uTime / uLoop), 1.1 + 0.35 * sin(6.2831853 * uTime / uLoop), -0.4 + 0.5 * sin(6.2831853 * uTime / uLoop));
  center.x += 0.35 * cos(6.2831853 * uTime / uLoop);   // カメラの横揺れの代わり
  vec3 world = center + position * scale;
  vec4 viewPos = viewMatrix * vec4(world, 1.0);
  vNormalW = normal;
  vWorld = world;
  vDepth = -viewPos.z;
  vIndex = idx;
  vCycle = cyc;
  gl_Position = projectionMatrix * viewPos;
}

//== fragment ==
uniform vec3 uBase;           // @default 1,0.44,0.38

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
  col *= 0.8 + 0.2 * ndl;
  gl_FragColor = vec4(col, 1.0);
}
