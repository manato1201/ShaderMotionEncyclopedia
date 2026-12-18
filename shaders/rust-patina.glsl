// 錆
// 鋼板の板にノイズの斑とリベット下の垂れ筋で錆を広げ、錆の部分だけ光沢を落とす。
// 光の往復は 6 秒で一周し、頭と尻が一致する。uOn = 0 ではきれいな鋼板になる。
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
uniform float uLoop;  // ループ秒数(6)
uniform float uOn;  // 比較用: 1 = 錆 / 0 = きれいな鋼板
uniform float uRust;  // 錆の広がり
uniform float uStreak;  // 垂れ筋の濃さ
uniform vec3 uSteelColor;  // 鋼の色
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
  vec2 p = vLocal; // x: -1.1..1.1 / y: -0.75..0.75
  // 錆の斑: 大きな広がりと細かい粒
  float patchN = fbm(p * 2.6 + 4.0) * 0.72 + fbm(p * 9.0) * 0.28;
  float rustMask = smoothstep(1.0 - uRust, 1.08 - uRust, patchN);
  // 垂れ筋: リベット 4 か所の下へ伸びる
  float streak = 0.0;
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    vec2 rivet = vec2(-0.82 + fi * 0.55, 0.55);
    float dx = abs(p.x - rivet.x + (fbm(vec2(p.y * 5.0, fi * 3.0)) - 0.5) * 0.05);
    float below = smoothstep(rivet.y, rivet.y - 0.15, p.y) * smoothstep(rivet.y - 1.15, rivet.y - 0.4, p.y);
    streak = max(streak, smoothstep(0.055, 0.0, dx) * below);
  }
  rustMask = clamp(rustMask + streak * uStreak * 0.85, 0.0, 1.0) * uOn;
  vec3 steel = uSteelColor * (0.9 + 0.2 * fbm(p * 22.0));
  vec3 rust = mix(vec3(0.36, 0.18, 0.09), vec3(0.55, 0.29, 0.14), fbm(p * 14.0 + 8.0));
  vec3 col = mix(steel, rust, rustMask);
  // 光: 鋼だけが光沢を持ち、錆は鈍い。光の向きは 6 秒で往復する
  float ph = uTime / uLoop;
  vec3 L = normalize(vec3(sin(ph * 6.2831853) * 0.7, 0.65, 0.75));
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vWorldPos);
  float ndl = max(dot(N, L), 0.0);
  vec3 H = normalize(L + V);
  float spec = pow(max(dot(N, H), 0.0), 42.0) * (1.0 - rustMask) * 0.9;
  col = col * (0.32 + 0.85 * ndl) + spec * uLightColor * 0.35;
  col = applyFog(col, vDepth);
  gl_FragColor = vec4(col, 1.0);
}

