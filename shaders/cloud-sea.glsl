// 雲海(GLSL)
// FBM 高さ場の雲の上面に太陽の陰影を付け、峰だけを突き出させる。off は谷が見える晴天。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 雲の流れは drift=t/uLoop の平行移動で、ループの終わりで頭の絵へ戻る(周期模様ではない)。

//== vertex ==
uniform float uTime;
uniform float uLoop;
uniform float uOn;      // 比較用: 1 = 効果あり / 0 = なし
uniform float uAmount;  // 雲の厚さ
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
  vec2 p = vec2(uv.x * 1.78, uv.y);
  float drift = t / uLoop;
  // 空
  vec3 col = mix(vec3(0.98, 0.80, 0.58), vec3(0.35, 0.55, 0.85), smoothstep(0.45, 1.0, uv.y));
  vec2 sun = vec2(1.38, 0.86);
  float sd = length(p - sun);
  col += vec3(1.0, 0.75, 0.45) * exp(-sd * sd * 18.0) * 0.9;
  col += vec3(1.0, 0.9, 0.7) * smoothstep(0.055, 0.045, sd) * 1.6;
  // 遠い山並み
  float ridge = 0.52 + 0.10 * vnoise(vec2(p.x * 2.2, 3.0)) + 0.04 * vnoise(vec2(p.x * 7.0, 9.0));
  col = mix(col, vec3(0.36, 0.44, 0.62), smoothstep(ridge + 0.004, ridge - 0.004, uv.y) * 0.75);
  // 谷(off で見える地面と川)
  vec3 valley = mix(vec3(0.16, 0.30, 0.20), vec3(0.30, 0.42, 0.26), fbm(p * vec2(3.0, 6.0)));
  float river = smoothstep(0.035, 0.012, abs(p.x - 0.85 - 0.25 * sin(uv.y * 9.0)));
  valley = mix(valley, vec3(0.55, 0.75, 0.9), river * 0.8);
  col = mix(col, valley, smoothstep(0.50, 0.46, uv.y));
  // 雲海(on)
  if (on > 0.5) {
    vec2 cp = vec2(p.x * 1.6 - drift * 1.6, uv.y * 3.2);
    float hgt = fbm(cp * 2.2) * 0.65 + fbm(cp * 5.0 + vec2(-drift * 3.0, 0.0)) * 0.35;
    float top = 0.30 + (hgt - 0.5) * 0.30 * uAmount + uv.x * 0.05;
    float e = 0.012;
    float hx = fbm((cp + vec2(e, 0.0)) * 2.2) * 0.65 + fbm((cp + vec2(e, 0.0)) * 5.0 + vec2(-drift * 3.0, 0.0)) * 0.35;
    float hy = fbm((cp + vec2(0.0, e)) * 2.2) * 0.65 + fbm((cp + vec2(0.0, e)) * 5.0 + vec2(-drift * 3.0, 0.0)) * 0.35;
    vec3 cn = normalize(vec3(-(hx - hgt) * 14.0, 1.0, -(hy - hgt) * 14.0));
    float ndl = clamp(dot(cn, normalize(vec3(0.55, 0.75, 0.35))), 0.0, 1.0);
    vec3 cloud = mix(vec3(0.35, 0.44, 0.62), vec3(1.05, 0.98, 0.92), pow(ndl, 1.4));
    cloud = mix(cloud, vec3(0.85, 0.88, 0.95), smoothstep(0.45, 0.30, uv.y) * 0.35);
    float cm = smoothstep(top + 0.035, top - 0.05, uv.y);
    col = mix(col, cloud, cm);
  }
  // 峰(雲より手前、裾は沈む)
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float px = 0.35 + fi * 0.55 + hash21(vec2(fi, 1.0)) * 0.15;
    float ph = 0.34 + hash21(vec2(fi, 2.0)) * 0.22;
    float pw = 0.30 + hash21(vec2(fi, 3.0)) * 0.14;
    float slope = ph * (1.0 - abs(p.x - px) / pw) + 0.03 * vnoise(vec2(p.x * 24.0, fi * 7.0));
    float m = smoothstep(slope + 0.003, slope - 0.003, uv.y);
    vec3 rock = mix(vec3(0.13, 0.16, 0.24), vec3(0.42, 0.40, 0.44), step(px, p.x) * 0.7 + 0.3 * vnoise(p * 18.0));
    rock = mix(rock, vec3(0.95, 0.96, 1.0), smoothstep(ph - 0.09, ph - 0.02, uv.y) * 0.85);
    float foot = on > 0.5 ? smoothstep(0.16, 0.30, uv.y) : 1.0;
    col = mix(col, rock, m * foot);
  }
  result = vec4(col, 1.0);
  vec3 outCol = result.rgb;
  float alpha = result.a;
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  outCol = mix(outCol, uFogColor, fog * 0.6);
  gl_FragColor = vec4(outCol, alpha);
}
