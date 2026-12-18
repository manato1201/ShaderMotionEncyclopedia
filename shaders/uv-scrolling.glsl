// UVスクロール(GLSL)
// uv に時間を足して fract で繰り返す。off は模様が止まる。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 時間の係数はループ 4s の整数周期にそろえ、頭と尻で絵が一致する。

//== vertex ==
uniform float uTime;
uniform float uLoop;
uniform float uOn;      // 比較用: 1 = 効果あり / 0 = なし
uniform float uAmount;  // 流速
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
  float flow = t / uLoop * 2.0 * uAmount * on;
  vec2 sp = vec2(uv.x * 3.0, uv.y * 2.0 + flow);
  // 山形(シェブロン)の繰り返し模様
  float chev = abs(fract(sp.y + abs(fract(sp.x) - 0.5) * 0.9) - 0.5);
  float band = smoothstep(0.30, 0.22, chev);
  float stripes = 0.5 + 0.5 * sin((uv.x * 3.0) * 6.2831853);
  float foam = fbm(vec2(uv.x * 9.0, uv.y * 5.0 + flow * 2.5));
  vec3 deep = vec3(0.05, 0.28, 0.48);
  vec3 shallow = vec3(0.22, 0.62, 0.85);
  vec3 col = mix(deep, shallow, band * 0.75 + stripes * 0.15);
  col = mix(col, uColorB, smoothstep(0.62, 0.80, foam) * 0.55 * on);
  col += vec3(0.9, 0.97, 1.0) * smoothstep(0.16, 0.10, chev) * 0.35;
  vec3 L = normalize(uLightDir);
  float ndl = clamp(dot(N, L) * 0.5 + 0.5, 0.0, 1.0);
  col *= 0.55 + 0.45 * ndl;
  result = vec4(col, 1.0);
  col = result.rgb;
  float alpha = result.a;
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.6);
  gl_FragColor = vec4(col, alpha);
}
