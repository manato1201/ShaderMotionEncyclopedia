// 作例から形を補間する変形(RBF)(GLSL)
// 芯の計算: 作例ポーズとの距離から放射基底関数の重みを求め、正規化して形状を合成する。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「作例にない中間の形が滑らかに推定される」、on = 0 が「最も近い作例へ形が跳ぶ」。
// 近似の明記: 作例形状は中心と半径と色だけに模式化する。重み exp(-(d/σ)^2) の正規化合成はそのまま実装する。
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
uniform float uOn;           // 1 = 作例にない中間の形が滑らかに推定される / 0 = 最も近い作例へ形が跳ぶ // @default 1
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
    vec2 ctrl = vec2(mix(-0.55, 0.55, tri), 0.28 * sin(tri * TAU));
    float w0 = exp(-pow(length(ctrl - vec2(-0.55, 0.0)) / 0.55, 2.0));
    float w1 = exp(-pow(length(ctrl - vec2(0.0, 0.30)) / 0.55, 2.0));
    float w2 = exp(-pow(length(ctrl - vec2(0.55, -0.05)) / 0.55, 2.0));
    float wsum = w0 + w1 + w2;
    vec2 c0 = vec2(-0.45, -0.05);
    vec2 c1 = vec2(0.0, 0.22);
    vec2 c2 = vec2(0.45, -0.18);
    vec2 center = (c0 * w0 + c1 * w1 + c2 * w2) / wsum;
    float radius = (0.20 * w0 + 0.30 * w1 + 0.17 * w2) / wsum;
    float nearest = max(w0, max(w1, w2));
    if (on < 0.5) {
      center = nearest == w0 ? c0 : (nearest == w1 ? c1 : c2);
      radius = nearest == w0 ? 0.20 : (nearest == w1 ? 0.30 : 0.17);
    }
    vec3 col = mix(vec3(0.12, 0.13, 0.17), vec3(0.24, 0.25, 0.32), uv.y);
    float blob = smoothstep(0.015, -0.015, length((p - center) * vec2(1.0, 1.25)) - radius);
    vec3 tint = (vec3(0.85, 0.40, 0.30) * w0 + vec3(0.35, 0.65, 0.85) * w1 + vec3(0.45, 0.80, 0.45) * w2) / wsum;
    col = mix(col, tint, blob);
    col = mix(col, vec3(0.95, 0.90, 0.80), smoothstep(0.035, 0.028, length(p - ctrl)));
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
