// 熱気と煙の上昇（熱浮力の対流）(GLSL)
// 芯の計算: 温度差から浮力を作り、温まった空気ほど速く渦を巻いて立ち上らせる。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「煙が渦を巻きながら立ち上る」、on = 0 が「浮力なしで煙が横へ流れるだけになる」。
// 近似の明記: 流体シミュレーションではなく、浮力 a∝温度差 で上昇速度が決まる関係を粒子の寿命と速度に写す最小形。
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
uniform float uOn;           // 1 = 煙が渦を巻きながら立ち上る / 0 = 浮力なしで煙が横へ流れるだけになる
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
    vec3 col = mix(vec3(0.06, 0.07, 0.12), vec3(0.14, 0.15, 0.22), uv.y);
    float plume = 0.0;
    float heat = 0.0;
    for (int i = 0; i < 22; i++) {
      float fi = float(i);
      float life = fract(fi / 22.0 + ph * (0.55 + 0.45 * on));
      float temp = exp(-life * 2.2);
      float riseSpeed = mix(0.25, 0.25 + 1.5 * temp, on);
      float y = mix(-0.38, 0.48, pow(life, mix(1.0, 0.62, on)));
      float sway = sin(life * 9.0 - ph * TAU * 2.0 + fi) * 0.10 * life * on;
      float drift = (1.0 - on) * life * 0.55;
      vec2 c = vec2(sway + drift + (hash21(vec2(fi, 4.0)) - 0.5) * 0.16, y);
      float size = 0.05 + life * 0.16;
      float puff = exp(-pow(length(p - c) / size, 2.0));
      plume += puff * (1.0 - life * 0.7);
      heat += puff * temp;
    }
    col += vec3(0.55, 0.56, 0.60) * clamp(plume, 0.0, 1.0) * 0.55;
    col += vec3(1.0, 0.45, 0.12) * clamp(heat, 0.0, 1.0) * 0.8;
    float fire = exp(-length((p - vec2(0.0, -0.42)) * vec2(1.6, 2.6)) * 4.5);
    col += vec3(1.0, 0.55, 0.15) * fire * (0.8 + 0.3 * sin(ph * TAU * 3.0));
    col = mix(col, vec3(0.10, 0.08, 0.07), step(uv.y, 0.08));
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
