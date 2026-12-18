// すりガラス(GLSL)
// 向こうの景色を広い滑らかさで評価して色の塊にし、粒と照りを重ねる。off は透明ガラス。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 時間の係数はループ 6s の整数周期にそろえ、頭と尻で絵が一致する。

//== vertex ==
uniform float uTime;
uniform float uLoop;
uniform float uOn;      // 比較用: 1 = 効果あり / 0 = なし
uniform float uAmount;  // ぼかしの強さ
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

vec3 behindScene(vec2 p, float blur, float t, float loopSec) {
  vec3 col = mix(vec3(0.85, 0.62, 0.38), vec3(0.30, 0.55, 0.78), smoothstep(0.2, 0.95, p.y));
  // 窓の光の帯
  float band = smoothstep(0.30 - blur, 0.34 + blur, p.x) * smoothstep(0.72 + blur, 0.68 - blur, p.x);
  col = mix(col, vec3(1.05, 0.95, 0.80), band * 0.55);
  // 植物の緑の塊
  float plant = smoothstep(0.27 + blur, 0.15 - blur, length((p - vec2(0.20, 0.30)) * vec2(1.0, 1.5)));
  col = mix(col, vec3(0.08, 0.42, 0.18), plant * 0.95);
  // 赤い花瓶
  float vase = smoothstep(0.10 + blur, 0.065 - blur, abs(p.x - 0.82)) * smoothstep(0.08 - blur, 0.14 + blur, p.y) * smoothstep(0.58 + blur, 0.52 - blur, p.y);
  col = mix(col, vec3(0.88, 0.16, 0.12), vase * 0.97);
  // 横切る人影(ループで往復)
  float walk = 0.5 + 0.38 * sin(t / loopSec * 6.2831853);
  float head = smoothstep(0.105 + blur, 0.075 - blur, length((p - vec2(walk, 0.72)) * vec2(1.5, 1.0)));
  float bodyM = smoothstep(0.15 + blur, 0.10 - blur, abs(p.x - walk)) * smoothstep(0.66 + blur, 0.62 - blur, p.y) * smoothstep(0.05 - blur, 0.12 + blur, p.y);
  col = mix(col, vec3(0.07, 0.09, 0.20), max(head, bodyM) * 0.96);
  return col;
}

void main() {
  float t = uTime;
  float on = uOn;
  vec2 uv = vUv;
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  vec4 result = vec4(0.0, 0.0, 0.0, 1.0);
  float blur = 0.06 * uAmount * on;
  vec3 col = behindScene(uv, blur, t, uLoop);
  // 多重サンプルでさらに溶かす(on のとき)
  if (on > 0.5) {
    vec3 acc = col;
    for (int i = 0; i < 8; i++) {
      float a = float(i) / 8.0 * 6.2831853;
      acc += behindScene(uv + vec2(cos(a), sin(a)) * blur * 0.9, blur, t, uLoop);
    }
    col = acc / 9.0;
  }
  float grain = hash21(floor(uv * vec2(360.0, 220.0)));
  col += (grain - 0.5) * 0.10 * on;
  float fres = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.0);
  col = mix(col, vec3(0.92, 0.96, 0.98), (0.035 + fres * 0.40) * on);
  float sheen = exp(-pow((uv.x + uv.y * 0.4 - 0.75 - 0.25 * sin(t / uLoop * 6.2831853)) * 6.0, 2.0));
  col += vec3(0.12) * sheen * on;
  result = vec4(col, 1.0);
  col = result.rgb;
  float alpha = result.a;
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.6);
  gl_FragColor = vec4(col, alpha);
}
