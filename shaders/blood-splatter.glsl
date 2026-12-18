// 血しぶき
// 壁の板に、放射状へ飛んで落ちる飛沫 42 粒と、着弾後に濃くなって薄れる染みを描く。
// 位相は 5 秒で一周し、頭と尻が一致する。uOn = 0 ではきれいな壁になる。
// Three.js の ShaderMaterial 用。光と霧の uniform は舞台と共通。

//== vertex ==
varying vec2 vLocal;
varying vec2 vUv;
varying vec3 vPos;
varying vec3 vNormalW;
varying vec3 vWorldPos;
varying float vDepth;
void main() {
  vLocal = position.xy;
  vUv = uv;
  vPos = position;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorldPos = world.xyz;
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime;  // 秒
uniform float uLoop;  // ループ秒数(5)
uniform float uOn;  // 比較用: 1 = 血しぶき / 0 = きれいな壁
uniform float uAmount;  // 量と濃さ
uniform vec3 uLightDir;  // 光へ向かう向き(ワールド)
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec2 vLocal;
varying vec2 vUv;
varying vec3 vPos;
varying vec3 vNormalW;
varying vec3 vWorldPos;
varying float vDepth;

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + 17.1;
    a *= 0.5;
  }
  return v / 0.9375;
}
vec3 applyFog(vec3 col, float depth) {
  float f = clamp((depth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  return mix(col, uFogColor, f);
}

void main() {
  vec2 p = vLocal; // x: -1.5..1.5 / y: -0.95..0.95。着弾点は原点
  float ph = fract(uTime / uLoop + 0.18); // 0 で着弾。代表コマで飛沫が見えるよう位相をずらす
  // 壁: 淡いコンクリート
  float wallNoise = fbm(p * 3.0);
  vec3 col = vec3(0.62, 0.60, 0.56) * (0.85 + 0.3 * wallNoise);
  vec3 blood = vec3(0.42, 0.03, 0.05);
  float stainAge = smoothstep(0.02, 0.22, ph) * (1.0 - smoothstep(0.78, 0.98, ph));
  // 中心の染み: ノイズで縁を崩す
  float centerD = length(p * vec2(1.0, 1.25)) + (fbm(p * 4.5 + 9.0) - 0.5) * 0.35;
  float center = smoothstep(0.34, 0.12, centerD) * stainAge;
  col = mix(col, blood, clamp(center, 0.0, 1.0) * uOn * uAmount);
  // 染みの点々: 格子ごとに 1 点、着弾点に近いほど濃い
  vec2 cell = floor(p * 9.0);
  vec2 cellUv = fract(p * 9.0) - 0.5;
  vec2 jitter = vec2(hash21(cell), hash21(cell + 31.0)) - 0.5;
  float dotD = length(cellUv - jitter * 0.7);
  float dotR = 0.05 + 0.16 * hash21(cell + 57.0) * exp(-length(p) * 1.6);
  float dots = smoothstep(dotR, dotR * 0.4, dotD) * stainAge * step(hash21(cell + 71.0), 0.75);
  col = mix(col, blood * 0.9, clamp(dots, 0.0, 1.0) * uOn * uAmount);
  // 垂れ: 中心から下へ伸びる筋
  float drip = smoothstep(0.05, 0.0, abs(p.x + (fbm(vec2(p.y * 6.0, 2.0)) - 0.5) * 0.08))
             * smoothstep(0.0, -0.25, p.y) * smoothstep(-0.75, -0.3, p.y) * stainAge;
  col = mix(col, blood * 0.85, clamp(drip, 0.0, 1.0) * uOn * uAmount * 0.8);
  // 飛沫: 42 粒が放射状へ飛び、重力で落ちる(ph 0..0.45)
  float fly = clamp(ph / 0.45, 0.0, 1.0);
  for (int i = 0; i < 42; i++) {
    float fi = float(i);
    float ang = hash21(vec2(fi, 3.0)) * 6.2831853;
    float speed = 0.5 + hash21(vec2(fi, 7.0)) * 1.5;
    vec2 vel = vec2(cos(ang), sin(ang)) * speed;
    vec2 pos = vel * fly * 0.55 + vec2(0.0, -1.1 * fly * fly);
    float r = 0.012 + hash21(vec2(fi, 11.0)) * 0.02;
    float d = length(p - pos);
    float a = smoothstep(r, r * 0.4, d) * (1.0 - smoothstep(0.8, 1.0, fly));
    col = mix(col, blood * 1.15, clamp(a, 0.0, 1.0) * uOn * uAmount);
  }
  float shade = 0.75 + 0.25 * max(dot(normalize(vNormalW), normalize(uLightDir)), 0.0);
  col *= shade;
  col = applyFog(col, vDepth);
  gl_FragColor = vec4(col, 1.0);
}

