// ろうそくの揺れる明かりをシェーダーで再現する(GLSL)
// 強さ・傾き・伸びを周期の違う正弦の重ね合わせで決め、点光源の強さと位置に使う。
// 周期はループ 6 秒に整数回(3・7・13 回など)なので、頭と尻の明るさが一致する。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix は Three.js が渡す。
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
uniform float uTime;   // 秒
uniform float uLoop;   // @default 6
uniform float uOn;     // @default 1

varying vec3 vWorld;
varying vec3 vNormalW;

// 揺れの 3 つの値: x=強さ(1±0.16)、y=傾き(最大約 0.10rad)、z=伸び(1±0.12)
vec3 flicker(float t) {
  float phase = 6.2831853 * t / uLoop;   // ループ 1 周で 2π
  float intensity = 1.0 + 0.16 * (0.55 * sin(3.0 * phase)
                                + 0.30 * sin(7.0 * phase + 1.3)
                                + 0.15 * sin(13.0 * phase + 4.1));
  float lean = 0.10 * (0.6 * sin(2.0 * phase + 0.7)
                     + 0.4 * sin(5.0 * phase + 2.9));
  float stretch = 1.0 + 0.12 * (0.6 * sin(3.0 * phase + 1.1)
                              + 0.4 * sin(8.0 * phase + 3.7));
  return vec3(intensity, lean, stretch);
}

void main() {
  // off(uOn=0)は一定の光: 強さ 1・傾き 0・伸び 1
  vec3 f = mix(vec3(1.0, 0.0, 1.0), flicker(uTime), step(0.5, uOn));
  // 炎の位置。傾きで横へ、伸びで少し上へ動く
  vec3 lightPos = vec3(sin(f.y) * 0.3, 1.5 + 0.16 * (f.z - 1.0), 0.0);
  vec3 toLight = lightPos - vWorld;
  float dist = length(toLight);
  vec3 L = toLight / max(dist, 0.001);
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  float atten = f.x * 1.7 / (1.0 + 0.45 * dist * dist);
  vec3 base = vec3(0.85, 0.82, 0.78);
  vec3 col = base * 0.10 + base * vec3(1.0, 0.72, 0.42) * atten * ndl;
  gl_FragColor = vec4(col, 1.0);
}
