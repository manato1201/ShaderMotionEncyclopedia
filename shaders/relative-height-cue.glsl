// 地面での高さ(遠い物ほど画面の上)をシェーダーで再現する(GLSL)
// 同じ地面に立つ物は、遠いほど足元が画面の上へ寄り、地平線へ近づく。足元の位置と地平線までの距離だけで、大きさを見なくても前後が読める。
// uTime でカメラの横揺れ(世界を横へずらす)と往復の位相 cyc が進み、絵が変わる。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// @harness geometry=sphere radius=0.3 instances=6

//== vertex ==
uniform float uTime;          // 秒
uniform float uLoop;          // @default 8
uniform float uSpacing;       // @default 2.0

varying vec3 vNormalW;
varying vec3 vWorld;
varying float vDepth;
varying float vIndex;
varying float vCycle;

void main() {
  float idx = float(gl_InstanceID);
  float cyc = 0.5 - 0.5 * cos(6.2831853 * uTime / uLoop);
  vec3 center = vec3(mod(idx, 2.0) < 0.5 ? -0.95 : 0.95, 0.55, -idx * uSpacing);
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
uniform vec3 uBase;           // @default 0.89,0.87,0.84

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
  float cx = mod(vIndex, 2.0) < 0.5 ? -0.95 : 0.95;
  float ring = smoothstep(0.05, 0.0, abs(length(vWorld.xz - vec2(cx, -vIndex * 2.0)) - 0.37));
  col = mix(col, vec3(0.25, 0.85, 0.78), ring * step(vWorld.y, 0.4));
  col *= 1.0 - 0.35 * dt;
  gl_FragColor = vec4(col, 1.0);
}
