// 重さの表現を頂点シェーダーで再現する(GLSL)
// ワールド座標の x が負の箱を重い方、正の箱を軽い方として、同じ高さ uLift まで持ち上げる。
// 重い方は持ち上げ前に 12% 沈み、1.2s から 1.8s の smootherstep で遅く上がって 3.0s に到達する。
// 軽い方は 3% だけ沈み、0.8s から 0.8s の easeOutCubic で素早く上がって 1.6s に到達する。
// uOn が 0 のときは、どちらも 0.6s から 1.6s の smoothstep で同じ動きになる。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix などは Three.js が渡す。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;   // 秒
uniform float uLoop;   // @default 6
uniform float uLift;   // @default 1.1
uniform float uOn;     // @default 1

varying vec3 vNormalW;
varying float vHeavy;

float seg(float t, float a, float b) {
  return clamp((t - a) / (b - a), 0.0, 1.0);
}
float smooth01(float u) { return u * u * (3.0 - 2.0 * u); }
float smoother01(float u) { return u * u * u * (u * (u * 6.0 - 15.0) + 10.0); }
float easeOutCubic(float u) { return 1.0 - pow(1.0 - u, 3.0); }
float easeInCubic(float u) { return u * u * u; }
float sinkPulse(float t, float a, float b, float c) {
  return smooth01(seg(t, a, b)) - smooth01(seg(t, b, c));
}

// 戻り値は (持ち上げ量, 縦の縮み率)
vec2 liftState(float t, float heavy) {
  if (uOn < 0.5) {
    float y = uLift * (smooth01(seg(t, 0.6, 2.2)) - smooth01(seg(t, 3.6, 5.2)));
    return vec2(y, 1.0);
  }
  if (heavy > 0.5) {
    float y = uLift * (smoother01(seg(t, 1.2, 3.0)) - smoother01(seg(t, 3.6, 5.2)));
    float squash = 1.0 - 0.12 * sinkPulse(t, 0.6, 1.2, 1.9)
                       - 0.08 * sinkPulse(t, 5.2, 5.45, 6.0);
    return vec2(y, squash);
  }
  float y = uLift * (easeOutCubic(seg(t, 0.8, 1.6)) - easeInCubic(seg(t, 3.6, 4.2)));
  float squash = 1.0 - 0.03 * sinkPulse(t, 0.6, 0.8, 1.1)
                     - 0.06 * sinkPulse(t, 4.2, 4.35, 4.8);
  return vec2(y, squash);
}

void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  float heavy = world.x < 0.0 ? 1.0 : 0.0;
  vec2 state = liftState(mod(uTime, uLoop), heavy);
  world.y = world.y * state.y + state.x;   // 底(y=0)を基準に縮めてから持ち上げる
  vHeavy = heavy;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * world;
}

//== fragment ==
varying vec3 vNormalW;
varying float vHeavy;

void main() {
  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = mix(vec3(1.0, 0.69, 0.34), vec3(0.16, 0.18, 0.20), vHeavy);
  vec3 col = base * (0.25 + 0.75 * ndl);
  gl_FragColor = vec4(col, 1.0);
}
