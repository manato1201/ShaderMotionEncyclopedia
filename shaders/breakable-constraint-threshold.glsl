// 壊れる拘束の閾値(レンガ壁の崩壊)(GLSL)
// 芯の計算: 衝撃点からの応力分布とレンガごとの閾値を比べ、超えた拘束だけを外して崩す。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「応力が閾値を超えた所だけ崩れ、遠いレンガは壁に残る」、on = 0 が「閾値なしで壁全体が一様に崩れる」。
// 近似の明記: 剛体シミュレーションではなく、応力場と閾値比較で拘束が外れる判定だけを取り出し、落下は変位で表す最小形。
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
uniform float uLoop;         // ループ秒数(5) // @default 5
uniform float uOn;           // 1 = 応力が閾値を超えた所だけ崩れ、遠いレンガは壁に残る / 0 = 閾値なしで壁全体が一様に崩れる // @default 1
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
vec3 shade(vec2 uv, float ph, float on) {
  vec2 p = (uv - 0.5) * vec2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    vec2 grid = vec2(10.0, 6.0);
    vec2 cell = floor(vec2(uv.x, uv.y) * grid);
    vec2 f = fract(vec2(uv.x, uv.y) * grid);
    vec2 center = (cell + 0.5) / grid;
    vec2 impact = vec2(0.38, 0.55);
    float stress = exp(-length((center - impact) * vec2(1.78, 1.0)) * 3.4) * mix(0.2, 1.25, tri);
    float threshold = 0.35 + 0.5 * hash21(cell);
    float broken = step(mix(0.55, threshold, on), stress);
    vec2 fall = vec2((hash21(cell + 7.0) - 0.5) * 0.10, -0.16 - 0.12 * hash21(cell + 3.0)) * broken;
    vec2 f2 = f - fall * grid;
    float brick = step(0.06, f2.x) * step(f2.x, 0.94) * step(0.10, f2.y) * step(f2.y, 0.90);
    vec3 brickCol = mix(vec3(0.55, 0.26, 0.18), vec3(0.68, 0.36, 0.24), hash21(cell + 11.0));
    brickCol *= 0.75 + 0.45 * clamp(stress, 0.0, 1.0);
    vec3 col = mix(vec3(0.55, 0.62, 0.70), vec3(0.78, 0.82, 0.86), uv.y);
    col = mix(col, brickCol, brick);
    col += vec3(1.0, 0.85, 0.5) * exp(-length((vec2(uv.x, uv.y) - impact) * vec2(1.78, 1.0)) * 14.0) * tri;
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
