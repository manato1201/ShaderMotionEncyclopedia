// ネオン管のちらつき(点滅の不調)をフラグメントシェーダーで照らす(GLSL)
// 消灯の時刻の表で明るさを決め、看板の中心からの距離で反射の届き方を出す。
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
uniform vec3 uSignPos;          // @default 0,1.7,-1.2
uniform float uAmbient;         // @default 0.07

varying vec3 vWorld;
varying vec3 vNormalW;

void main() {
  vec3 n = normalize(vNormalW);
  float ph = uTime - uLoop * floor(uTime / uLoop);
  float level = 0.94 + 0.06 * sin(6.2831853 * 13.0 * uTime);
  level *= 1.0 - 0.92 * smoothstep(1.14, 1.2, ph) * (1.0 - smoothstep(1.32, 1.4, ph));
  level *= 1.0 - 0.85 * smoothstep(2.94, 3.0, ph) * (1.0 - smoothstep(3.06, 3.14, ph));
  level *= 1.0 - 0.92 * smoothstep(4.44, 4.5, ph) * (1.0 - smoothstep(4.56, 4.64, ph));
  level *= 1.0 - 0.6 * smoothstep(5.34, 5.4, ph) * (1.0 - smoothstep(5.46, 5.54, ph));
  vec3 toP = vWorld - uSignPos;
  float dist = length(toP);
  float att = 1.0 / (1.0 + 0.35 * dist * dist);
  float ndl = max(dot(n, -toP / max(dist, 0.001)), 0.0);
  vec3 neon = vec3(0.25, 0.85, 0.78);
  vec3 col = vec3(0.8, 0.78, 0.74) * (uAmbient + 0.25 * ndl * att) + neon * level * att * (0.35 + 0.65 * ndl) * 1.4;
  gl_FragColor = vec4(col, 1.0);
}
