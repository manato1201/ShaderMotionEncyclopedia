// つながる順に組み上がる橋(GLSL)
// 芯の計算: 接続関係の順序(支える部品から)で部品を現し、組み立ての理屈を見せる。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「橋脚から主塔・ケーブル・橋桁・照明の順に組み上がる」、on = 0 が「全部が一斉にフェードインする」。
// 近似の明記: 接続グラフの走査そのものではなく、依存順序のレベル(0〜4)を部品に割り当てて順に現す最小形。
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
uniform float uLoop;         // ループ秒数(5)
uniform float uOn;           // 1 = 橋脚から主塔・ケーブル・橋桁・照明の順に組み上がる / 0 = 全部が一斉にフェードインする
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
float revealAt(float progress, float level, float on) {
  return clamp(progress - level * on, 0.0, 1.0);
}
float partMask(vec2 p, float level) {
  if (level < 0.5) {
    float m = smoothstep(0.01, -0.01, abs(p.x + 0.45) - 0.06) * step(p.y, -0.05);
    m = max(m, smoothstep(0.01, -0.01, abs(p.x - 0.45) - 0.06) * step(p.y, -0.05));
    return m;
  }
  if (level < 1.5) return smoothstep(0.01, -0.01, abs(p.x) - 0.045) * step(-0.05, p.y) * step(p.y, 0.42);
  if (level < 2.5) {
    float m = smoothstep(0.012, 0.006, segd(p, vec2(0.0, 0.42), vec2(-0.72, -0.02)));
    m = max(m, smoothstep(0.012, 0.006, segd(p, vec2(0.0, 0.42), vec2(0.72, -0.02))));
    m = max(m, smoothstep(0.010, 0.005, segd(p, vec2(0.0, 0.30), vec2(-0.45, -0.02))));
    m = max(m, smoothstep(0.010, 0.005, segd(p, vec2(0.0, 0.30), vec2(0.45, -0.02))));
    return m;
  }
  if (level < 3.5) return smoothstep(0.01, -0.01, abs(p.y + 0.04) - 0.035) * step(abs(p.x), 0.80);
  float m = exp(-length(p - vec2(-0.60, 0.05)) * 22.0);
  m += exp(-length(p - vec2(-0.30, 0.05)) * 22.0);
  m += exp(-length(p - vec2(0.30, 0.05)) * 22.0);
  m += exp(-length(p - vec2(0.60, 0.05)) * 22.0);
  return clamp(m, 0.0, 1.0);
}
vec3 shade(vec2 uv, float ph, float on) {
  vec2 p = (uv - 0.5) * vec2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float progress = mix(tri * 1.2, tri * 5.4, on);
    vec3 col = mix(vec3(0.50, 0.66, 0.86), vec3(0.82, 0.88, 0.94), uv.y);
    col = mix(col, vec3(0.22, 0.42, 0.60), step(uv.y, 0.20));
    float pier = partMask(p, 0.0);
    float tower = partMask(p, 1.0);
    float cable = partMask(p, 2.0);
    float deck = partMask(p, 3.0);
    float lamp = partMask(p, 4.0);
    col = mix(col, vec3(0.45, 0.44, 0.42), pier * revealAt(progress, 0.0, on));
    col = mix(col, vec3(0.72, 0.36, 0.28), tower * revealAt(progress, 1.0, on));
    col = mix(col, vec3(0.92, 0.90, 0.86), cable * revealAt(progress, 2.0, on));
    col = mix(col, vec3(0.30, 0.34, 0.40), deck * revealAt(progress, 3.0, on));
    col += vec3(1.0, 0.85, 0.45) * lamp * revealAt(progress, 4.0, on);
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
