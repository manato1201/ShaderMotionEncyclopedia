// 燃える縁で消える
// ノイズ値 n がしきい値を下回った画素を discard で捨て、境目のすぐ外側を赤く光らせ、その内側を炭のように暗くする。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix・cameraPosition は Three.js が渡す。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す。

//== vertex ==
varying vec3 vObjPos;
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;
void main() {
  vObjPos = position;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uProgress;   // 0 = 全部ある / 1 = 全部燃え尽きる
uniform float uEdgeWidth;  // 光る縁の幅(ノイズ値の幅)
uniform float uCharWidth;  // 炭の帯の幅(ノイズ値の幅)
uniform float uNoiseScale; // ノイズの細かさ
uniform float uGlow;       // 縁の明るさ
uniform float uFade;       // 比較用: 1 = 一様に薄くして消す
uniform float uTime;       // 秒。縁のゆらぎに使う
uniform vec3 uBaseColor;
uniform vec3 uEmberColor;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
varying vec3 vObjPos;
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;
float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}
float vnoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  float a = mix(hash13(i), hash13(i + vec3(1, 0, 0)), u.x);
  float b = mix(hash13(i + vec3(0, 1, 0)), hash13(i + vec3(1, 1, 0)), u.x);
  float c = mix(hash13(i + vec3(0, 0, 1)), hash13(i + vec3(1, 0, 1)), u.x);
  float d = mix(hash13(i + vec3(0, 1, 1)), hash13(i + vec3(1, 1, 1)), u.x);
  return mix(mix(a, b, u.y), mix(c, d, u.y), u.z);
}
float fbm(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + 17.1;
    a *= 0.5;
  }
  return v / 0.9375;
}
vec3 shade(vec3 base, vec3 N, vec3 posW, float depth, float specPow, float specAmt) {
  vec3 V = normalize(cameraPosition - posW);
  vec3 H = normalize(uLightDir + V);
  float ndl = max(dot(N, uLightDir), 0.0);
  float spec = pow(max(dot(N, H), 0.0), specPow) * specAmt * ndl;
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 col = base * (ambient + uLightColor * ndl) / 3.14159265 + uLightColor * spec;
  float fog = clamp((depth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  return mix(col, uFogColor, fog);
}
void main() {
  float n = smoothstep(0.22, 0.78, fbm(vObjPos * uNoiseScale));
  float alpha = 1.0;
  float edge = 0.0;
  float charBand = 0.0;
  if (uFade > 0.5) {
    alpha = 1.0 - uProgress;
    if (alpha < 0.004) discard;
  } else {
    // progress 0 では cut が負になり、穴も縁も炭も出ない。1 で cut = 1 になり消え切る
    float cut = uProgress * (1.0 + uEdgeWidth + uCharWidth) - (uEdgeWidth + uCharWidth);
    if (n <= cut) discard;                       // 燃え尽きた所
    edge = 1.0 - smoothstep(cut, cut + uEdgeWidth, n);
    charBand = 1.0 - smoothstep(cut + uEdgeWidth, cut + uEdgeWidth + uCharWidth, n);
  }
  float facing = gl_FrontFacing ? 1.0 : -1.0;
  vec3 N = normalize(vNormalW) * facing;
  vec3 base = uBaseColor * (1.0 - 0.88 * charBand);   // 炭はほぼ黒
  vec3 col = shade(base, N, vPosW, vDepth, 32.0, 0.15);
  float flicker = 0.82 + 0.30 * sin(uTime * 23.0 + n * 44.0) * sin(uTime * 7.0 + n * 13.0);
  col += uEmberColor * edge * uGlow * flicker;
  gl_FragColor = vec4(col, alpha);
}
