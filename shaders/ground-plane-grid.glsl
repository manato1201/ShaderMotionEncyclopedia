// 地面の格子で距離を刻むをシェーダーで再現する(GLSL)
// 地面に等間隔の格子を引くと、奥ほど目が詰まって見える遠近の圧縮がそのまま距離の目盛りになる。物の足元が何マス目にあるかで位置が測れる。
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
  float lx = smoothstep(0.46, 0.5, abs(fract(vWorld.x) - 0.5)); // 縦線 1.0 間隔
  float lz = smoothstep(0.48, 0.5, abs(fract(vWorld.z / 2.0) - 0.5)); // 横線 2.0 間隔
  float line = max(lx, lz) * step(vWorld.y, 0.05);
  col = mix(col, vec3(0.25, 0.85, 0.78), line);
  col *= 1.0 - 0.35 * dt;
  gl_FragColor = vec4(col, 1.0);
}
