// 影のずれで奥行きの面を読むをシェーダーで再現する(GLSL)
// 浮いた物の影は、光の向きへずれて地面に落ちる。影と物のずれの向きと距離がそろうと、物がどの奥行きの面にいるかが影の位置から読める。
// uTime でカメラの横揺れ(世界を横へずらす)と往復の位相 cyc が進み、絵が変わる。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// @harness geometry=sphere radius=0.32 instances=6

//== vertex ==
uniform float uTime;          // 秒
uniform float uLoop;          // @default 8
uniform float uSpacing;       // @default 1.8

varying vec3 vNormalW;
varying vec3 vWorld;
varying float vDepth;
varying float vIndex;
varying float vCycle;

void main() {
  float idx = float(gl_InstanceID);
  float cyc = 0.5 - 0.5 * cos(6.2831853 * uTime / uLoop);
  vec3 center = vec3(mod(idx, 2.0) < 0.5 ? -0.85 : 0.85, 0.95, -idx * uSpacing);
  float scale = 1.0;
  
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
  col *= 1.0 - 0.45 * dt;
  gl_FragColor = vec4(col, 1.0);
}
