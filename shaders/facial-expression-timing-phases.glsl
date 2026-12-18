// 表情の立ち上がりと消え方(演技のタイミング)(GLSL)
// 芯の計算: 眉・目・口で立ち上がりの遅延と戻りの速さを変え、表情の演技タイミングを作る。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「眉が先に上がり目・口が遅れて開いてゆっくり戻る」、on = 0 が「全パーツが瞬時に同時切り替えになる」。
// 近似の明記: 顔の造形ではなく、パーツごとの遅延(眉0・目0.04・口0.09ループ)と非対称な立ち上がり/戻りの位相計算を模式顔で示す最小形。
// ph はループ内の位置(0..1)。時間の係数は整数周期か往復(tri)なので、ループの頭と尻で絵が一致する。
// Three.js の ShaderMaterial 用。position・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。

//== vertex ==
varying vec2 vUv;
varying float vDepth;

void main() {
  vUv = uv;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime;         // 秒
uniform float uLoop;         // ループ秒数(10) // @default 10
uniform float uOn;           // 1 = 眉が先に上がり目・口が遅れて開いてゆっくり戻る / 0 = 全パーツが瞬時に同時切り替えになる // @default 1
uniform vec3 uLightDir; // @default -0.4,0.75,0.5
uniform vec3 uLightColor; // @default 1,1,1
uniform vec3 uSkyColor; // @default 0.2,0.25,0.3
uniform vec3 uGroundColor; // @default 0.02,0.02,0.02
uniform vec3 uFogColor; // @default 0.01,0.01,0.012
uniform float uFogNear; // @default 9
uniform float uFogFar; // @default 30

varying vec2 vUv;
varying float vDepth;

const float TAU = 6.28318530718;
float hash21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * vnoise(p); p = p * 2.03 + vec2(17.3, 9.1); a *= 0.5; }
  return v;
}
float segd(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
  return length(pa - ba * h);
}
vec3 clamp3(vec3 c) {
  return vec3(clamp(c.x, 0.0, 1.0), clamp(c.y, 0.0, 1.0), clamp(c.z, 0.0, 1.0));
}
float partPhase(float ph, float delay, float on) {
  float t = fract(ph - delay * on);
  float rise = smoothstep(0.05, 0.22, t);
  float fall = 1.0 - smoothstep(0.45, 0.85, t);
  float smoothVal = rise * fall;
  float stepVal = step(0.05, t) * (1.0 - step(0.45, t));
  return mix(stepVal, smoothVal, on);
}
vec3 shade(vec2 uv, float ph, float on) {
  vec2 p = (uv - 0.5) * vec2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float brow = partPhase(ph, 0.00, on);
    float eye = partPhase(ph, 0.04, on);
    float mouth = partPhase(ph, 0.09, on);
    vec3 col = mix(vec3(0.16, 0.18, 0.24), vec3(0.30, 0.32, 0.40), uv.y);
    float face = smoothstep(0.02, -0.02, length(p * vec2(1.25, 1.0)) - 0.42);
    col = mix(col, vec3(0.96, 0.80, 0.66), face);
    float browY = 0.20 + brow * 0.07;
    float browD = min(segd(p, vec2(-0.30, browY), vec2(-0.10, browY + brow * 0.03)),
                      segd(p, vec2(0.10, browY + brow * 0.03), vec2(0.30, browY)));
    col = mix(col, vec3(0.16, 0.10, 0.08), smoothstep(0.018, 0.010, browD));
    float eyeOpen = 0.018 + eye * 0.045;
    float eyeD = min(length((p - vec2(-0.20, 0.06)) * vec2(1.0, 0.05 / eyeOpen)),
                     length((p - vec2(0.20, 0.06)) * vec2(1.0, 0.05 / eyeOpen)));
    col = mix(col, vec3(0.10, 0.08, 0.08), smoothstep(0.055, 0.045, eyeD));
    float mouthOpen = 0.012 + mouth * 0.075;
    float mouthD = length((p - vec2(0.0, -0.20)) * vec2(1.0, 0.06 / mouthOpen));
    col = mix(col, vec3(0.55, 0.22, 0.20), smoothstep(0.11, 0.09, mouthD));
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
