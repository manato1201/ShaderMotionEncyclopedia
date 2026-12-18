// ポータル(GLSL)
// 極座標の渦。角度を半径と時間でずらして FBM を引く。off は膜が消えて向こうが見える。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 時間の係数はループ 6s の整数周期にそろえ、頭と尻で絵が一致する。

//== vertex ==
uniform float uTime;
uniform float uLoop;
uniform float uOn;      // 比較用: 1 = 効果あり / 0 = なし
uniform float uAmount;  // 渦の強さ
varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vLocal;
varying vec3 vPosW;
varying float vDepth;

void main() {
  vec3 pos = position;
  vec3 nrm = normal;
  // 形はそのまま、見え方はフラグメントで作る
  vUv = uv;
  vLocal = position;
  vNormalW = normalize(mat3(modelMatrix) * nrm);
  vec4 world = modelMatrix * vec4(pos, 1.0);
  vPosW = world.xyz;
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime;
uniform float uLoop;
uniform float uOn;
uniform float uAmount;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vLocal;
varying vec3 vPosW;
varying float vDepth;

float hash21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1, 0)), f.x),
             mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = p * 2.03 + 11.7; a *= 0.5; }
  return s;
}

void main() {
  float t = uTime;
  float on = uOn;
  vec2 uv = vUv;
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  vec4 result = vec4(0.0, 0.0, 0.0, 1.0);
  vec2 p = uv * 2.0 - 1.0;
  float r = length(p);
  float ang = atan(p.y, p.x);
  float spin = t / uLoop * 12.5663706;
  float swirl = ang + (1.0 - r) * 4.2 * uAmount - spin;
  float flow = fbm(vec2(swirl * 1.6, r * 3.2 - t / uLoop * 2.0));
  float bands = 0.5 + 0.5 * sin(swirl * 3.0 + flow * 7.0);
  vec3 deep = vec3(0.02, 0.05, 0.16);
  vec3 mid = mix(uColorB, uColorA, flow);
  vec3 col = mix(deep, mid, smoothstep(0.0, 0.75, r) * (0.35 + 0.65 * bands));
  col += uColorA * pow(smoothstep(0.72, 1.0, r), 2.0) * 1.8;
  col += vec3(0.9, 1.0, 1.0) * pow(bands, 6.0) * smoothstep(0.25, 0.9, r) * 0.7;
  col *= 0.55 + 0.45 * smoothstep(0.0, 0.45, r);
  float alpha = smoothstep(1.0, 0.965, r) * on;
  result = vec4(col * (0.4 + 0.6 * on), alpha);
  col = result.rgb;
  alpha = result.a;
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.6);
  gl_FragColor = vec4(col, alpha);
}
