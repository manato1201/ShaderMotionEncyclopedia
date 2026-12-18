// ガラスを伝う雨滴(GLSL)
// 背景の街明かりを滴の内側だけ反転・圧縮して引く。伝う滴は尾の筋を残す。off は乾いたガラス。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 時間の係数はループ 8s の整数周期にそろえ、頭と尻で絵が一致する。

//== vertex ==
uniform float uTime;
uniform float uLoop;
uniform float uOn;      // 比較用: 1 = 効果あり / 0 = なし
uniform float uAmount;  // 雨滴の量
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

vec3 cityBg(vec2 p) {
  vec3 col = mix(vec3(0.03, 0.05, 0.10), vec3(0.10, 0.13, 0.22), p.y);
  col += vec3(0.05, 0.04, 0.02) * pow(1.0 - p.y, 2.0);
  vec2 g = p * vec2(18.0, 10.0);
  vec2 id = floor(g);
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 c = id + vec2(float(i), float(j));
    float h = hash21(c);
    if (h < 0.45) continue;
    vec2 center = (c + 0.5 + (vec2(hash21(c + 7.1), hash21(c + 3.7)) - 0.5) * 0.7) / vec2(18.0, 10.0);
    float d = length((p - center) * vec2(1.6, 1.0));
    vec3 warm = mix(vec3(1.0, 0.62, 0.28), vec3(0.35, 0.85, 0.95), step(0.8, hash21(c + 1.3)));
    col += warm * exp(-d * d * 900.0) * (0.5 + h);
    col += warm * exp(-d * d * 150.0) * 0.12;
  }
  float sil = smoothstep(0.30 + 0.10 * vnoise(vec2(p.x * 6.0, 0.0)), 0.28, p.y);
  col = mix(col, vec3(0.015, 0.02, 0.035), sil * 0.85);
  return col;
}

// 滴 1 個: 球の一部をレンズと見て、背景を上下左右逆に縮めて映す。縁は暗く、下側に光がたまる
vec3 drop(vec3 col, vec2 p, vec2 c, float r) {
  vec2 q = (p - c) * vec2(1.6, 1.0) / r;
  q.y *= q.y > 0.0 ? 1.12 : 0.9;
  float d = length(q);
  // 下に落ちる影
  col *= 1.0 - 0.28 * smoothstep(1.45, 1.0, length(q + vec2(0.0, 0.32))) * step(1.0, d);
  if (d >= 1.0) return col;
  float z = sqrt(1.0 - d * d);
  vec3 inside = cityBg(c - q * vec2(1.0 / 1.6, 1.0) * r * (2.2 + 4.0 * d)) * 1.5 + 0.03;
  inside *= 1.0 - smoothstep(0.55, 1.0, d) * (0.45 + 0.35 * q.y);
  inside += vec3(0.75, 0.85, 1.0) * smoothstep(0.35, 0.95, d) * max(-q.y, 0.0) * 0.3;
  float spark = length(q - vec2(-0.35, 0.42));
  inside += vec3(1.0, 1.0, 1.0) * smoothstep(0.24, 0.06, spark) * 0.85 + vec3(0.6, 0.7, 0.85) * pow(1.0 - z, 3.0) * 0.15;
  return mix(col, inside, smoothstep(1.0, 0.9, d));
}

void main() {
  float t = uTime;
  float on = uOn;
  vec2 uv = vUv;
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  vec4 result = vec4(0.0, 0.0, 0.0, 1.0);
  vec2 p = uv;
  vec3 col = cityBg(p);
  if (on > 0.5) {
    // 静止した小滴: 大きさの違う 2 層
    for (int layer = 0; layer < 2; layer++) {
      vec2 cells = layer == 0 ? vec2(44.0, 27.0) : vec2(19.0, 12.0);
      vec2 id1 = floor(p * cells) + float(layer) * 31.0;
      vec2 base = floor(p * cells);
      vec2 c1 = (base + 0.3 + 0.4 * vec2(hash21(id1), hash21(id1 + 5.2))) / cells;
      float r1 = (layer == 0 ? 0.007 : 0.012) * (0.6 + 0.8 * hash21(id1 + 9.4));
      if (hash21(id1 + 2.8) < (layer == 0 ? 0.34 : 0.3) * uAmount) col = drop(col, p, c1, r1);
    }
    // 伝う滴: 列ごとに時刻をずらして下へ。通った跡は曇りが拭われる
    vec2 g2 = vec2(p.x * 14.0, p.y * 8.0);
    vec2 id2 = floor(g2);
    float h2 = hash21(id2 + 13.7);
    float cyc = fract(h2 + t / uLoop * (1.0 + floor(h2 * 2.0)));
    float dropY = 1.05 - cyc * 1.25;
    float dropX = (id2.x + 0.3 + 0.4 * hash21(id2 + 4.1)) / 14.0
                + 0.006 * sin((p.y * 40.0) + h2 * 40.0);
    float r2 = (0.018 + 0.012 * hash21(id2 + 6.6)) * min(uAmount, 1.4);
    if (hash21(id2 + 8.9) < 0.55 * uAmount) {
      float trail = smoothstep(r2 * 0.55, r2 * 0.15, abs(p.x - dropX) * 1.6)
                  * smoothstep(dropY + 0.34, dropY + 0.02, p.y) * step(dropY, p.y);
      col = mix(col, cityBg(p + vec2(0.0, -0.04)) * 1.3, trail * 0.7);
      // 跡に残る粒
      float beadY = (floor(p.y * 30.0) + 0.5) / 30.0;
      if (beadY > dropY + 0.04 && beadY < dropY + 0.28)
        col = drop(col, p, vec2(dropX + 0.004 * sin(beadY * 90.0), beadY), r2 * 0.32);
      col = drop(col, p, vec2(dropX, dropY), r2);
    }
  }
  result = vec4(col, 1.0);
  col = result.rgb;
  float alpha = result.a;
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.6);
  gl_FragColor = vec4(col, alpha);
}
