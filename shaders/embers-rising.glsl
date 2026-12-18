// 舞い上がる火の粉
// 夜空と木立の影の前に、格子ごとの点が上昇・横揺れ・明滅する火の粉を 3 層重ね、火元の明かりを下に置く。
// ph はループ内の位置(0..1)。時間の係数はすべて整数周期なので、頭と尻で絵が一致する。
// on = 0 が比較の「火の粉のない焚き火」、on = 1 が「舞い上がる火の粉」。
// Three.js の ShaderMaterial 用。position・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す。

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
uniform float uLoop;         // ループ秒数(8)
uniform float uOn;           // 1 = 舞い上がる火の粉 / 0 = 火の粉のない焚き火(比較用)
uniform float uEmberAmt;  // 火の粉の量(0.8)
uniform float uRiseCycles;  // 上昇の速さ(周/loop)(2)
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec2 vUv;
varying float vDepth;

const float TAU = 6.28318530718;
float frc(float x) { return x - floor(x); }
float hash21(vec2 p) {
  vec2 q = fract(p * vec2(123.34, 345.45));
  float d = dot(q, q + vec2(34.345, 34.345));
  q += vec2(d, d);
  return fract(q.x * q.y);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (vec2(3.0, 3.0) - f * 2.0);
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
    p = p * 2.03 + vec2(17.3, 9.1);
    a *= 0.5;
  }
  return v;
}
float capsule(vec2 p, vec2 a, vec2 b, float r) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
  return length(pa - ba * h) - r;
}
float circle(vec2 p, vec2 c, float r) { return length(p - c) - r; }


vec3 shade(vec2 uv, float ph, float on, float emberAmt, float riseCycles) {
  vec2 p = uv;
  float ang = ph * TAU;
  // 夜空と木立の影
  vec3 col = mix(vec3(0.012, 0.016, 0.030), vec3(0.030, 0.045, 0.075), p.y);
  float treeLine = 0.30 + 0.10 * vnoise(vec2(p.x * 9.0, 2.0)) + 0.05 * vnoise(vec2(p.x * 27.0, 5.0));
  float trees = 1.0 - smoothstep(treeLine - 0.01, treeLine + 0.01, p.y);
  col = mix(col, vec3(0.006, 0.010, 0.012), trees);
  // 星
  vec2 sg = p * vec2(90.0, 52.0);
  vec2 scell = floor(sg);
  float srnd = hash21(scell);
  float sstar = exp(-length(fract(sg) - vec2(0.5, 0.5)) * 10.0) * (srnd >= 0.94 ? 1.0 : 0.0);
  col += vec3(0.7, 0.8, 0.95) * sstar * 0.5 * smoothstep(0.35, 0.7, p.y);
  // 火元の明かり(明滅する)
  float flicker = 0.82 + 0.18 * sin(ang * 7.0) * sin(ang * 3.0 + 1.3);
  float fireGlow = exp(-length((p - vec2(0.5, 0.10)) * vec2(1.5, 2.6)) * 3.4);
  col += vec3(1.0, 0.42, 0.10) * fireGlow * (0.25 + 0.75 * on) * flicker * 0.85;
  float flame = exp(-length((p - vec2(0.5, 0.16)) * vec2(4.2, 2.0)) * 2.6)
    * (0.75 + 0.25 * vnoise(vec2(p.x * 22.0, p.y * 9.0 - ph * 6.0)));
  col += vec3(1.0, 0.55, 0.16) * flame * (0.3 + 0.7 * on) * 1.1;
  // 火の粉: 3 層の格子。点は上昇し、横に揺れ、明滅する
  float cycles = floor(riseCycles + 0.5);
  float fl = 0.0;
  for (int layer = 0; layer < 3; layer++) {
    fl += 1.0;
    float scale = 15.0 + fl * 6.0;
    vec2 g = vec2(p.x * scale * 1.5, p.y * scale);
    vec2 cell = floor(g);
    vec2 f = fract(g) - vec2(0.5, 0.5);
    float rnd = hash21(cell + fl * 31.7);
    float life = frc(ph * cycles * (0.7 + 0.3 * fl) + rnd * 7.0);
    float sway = sin(ang * 2.0 + rnd * TAU + life * 5.0) * 0.30;
    vec2 offs = vec2((hash21(cell + vec2(7.7, 7.7)) - 0.5) * 0.7 + sway, life * 1.6 - 0.8);
    float d = length(f - offs);
    float size = (0.16 - fl * 0.035) * (0.6 + 0.7 * fract(rnd * 3.3));
    float dotGlow = exp(-d / max(size, 0.02)) ;
    float alive = (rnd >= 1.0 - emberAmt * 0.8 ? 1.0 : 0.0) * smoothstep(0.06, 0.30, p.y);
    float fade = (1.0 - life) * smoothstep(0.0, 0.12, life);
    float twinkle = 0.55 + 0.45 * sin(ang * 9.0 + rnd * 40.0);
    vec3 emberCol = mix(vec3(1.0, 0.30, 0.05), vec3(1.0, 0.62, 0.18), 1.0 - life);
    float spread = exp(-abs(p.x - 0.5) * (2.2 - life * 1.1));
    col += emberCol * dotGlow * alive * fade * twinkle * spread * on * 1.6;
  }
  return col;
}

void main() {
  float ph = frc(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn, uEmberAmt, uRiseCycles);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.35);
  gl_FragColor = vec4(col, 1.0);
}
