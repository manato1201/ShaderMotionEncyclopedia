// 準結晶タイル(10回対称の模様)(GLSL)
// 芯の計算: 5方向の余弦波を重ねて10回対称で周期のない秩序ある模様を作る。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「10回対称の準結晶らしい模様になる」、on = 0 が「2方向の周期格子になる」。
// 近似の明記: 高次元格子の切り取りと射影(cut-and-project)そのものではなく、その模様と等価な5方向余弦波の重ね合わせで表す最小形。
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
uniform float uLoop;         // ループ秒数(10)
uniform float uOn;           // 1 = 10回対称の準結晶らしい模様になる / 0 = 2方向の周期格子になる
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
vec3 shade(vec2 uv, float ph, float on) {
  vec2 p = (uv - 0.5) * vec2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float sum = 0.0;
    for (int i = 0; i < 5; i++) {
      float a = float(i) * TAU / 5.0;
      vec2 dir = vec2(cos(a), sin(a));
      sum += cos(dot(p, dir) * 16.0 - ph * TAU);
    }
    float quasi = 0.5 + 0.5 * sum / 5.0;
    float grid = 0.5 + 0.25 * (cos(p.x * 16.0 - ph * TAU) + cos(p.y * 16.0 - ph * TAU));
    float v = mix(grid, quasi, on);
    vec3 col = mix(vec3(0.10, 0.14, 0.28), vec3(0.85, 0.72, 0.42), smoothstep(0.35, 0.85, v));
    col = mix(col, vec3(0.95, 0.92, 0.85), smoothstep(0.86, 0.97, v));
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
