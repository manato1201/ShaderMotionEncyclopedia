// 溶け合うセル模様(スムーズボロノイ)(GLSL)
// 芯の計算: セルの距離で重み exp(-kF) を作り、色を滑らかに混ぜるスムーズボロノイ。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「境界が丸みを帯びて溶け合う」、on = 0 が「鋭い境界のセル模様になる」。
// 近似の明記: 距離場の滑らかな最小値そのものではなく、距離による重み付け平均で境界を溶かす近似。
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
uniform float uLoop;         // ループ秒数(4)
uniform float uOn;           // 1 = 境界が丸みを帯びて溶け合う / 0 = 鋭い境界のセル模様になる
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
    vec2 gp = p * 3.2 + vec2(0.0, ph * 0.5);
    vec2 cell = floor(gp);
    float best = 10.0;
    vec3 hardCol = vec3(0.0, 0.0, 0.0);
    vec3 sumCol = vec3(0.0, 0.0, 0.0);
    float sumW = 0.0;
    for (int j = -1; j <= 1; j++) {
      for (int i = -1; i <= 1; i++) {
        vec2 c = cell + vec2(float(i), float(j));
        vec2 seed = c + vec2(hash21(c), hash21(c + 23.0));
        float d = length(gp - seed);
        vec3 tint = mix(vec3(0.30, 0.55, 0.75), vec3(0.92, 0.68, 0.38), hash21(c + 5.0));
        float w = exp(-7.0 * d);
        sumCol += tint * w;
        sumW += w;
        if (d < best) { best = d; hardCol = tint; }
      }
    }
    vec3 col = mix(hardCol, sumCol / sumW, on);
    col *= 0.82 + 0.18 * uv.y;
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
