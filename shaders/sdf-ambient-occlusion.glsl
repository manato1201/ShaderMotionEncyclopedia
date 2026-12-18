// 隅や窪みが暗くなる環境遮蔽(AO)(GLSL)
// 芯の計算: 距離場を法線方向に数点標本し、近くの遮蔽物ほど環境光を弱めるAO近似。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「隅や接地部が暗くなり存在感が出る」、on = 0 が「遮蔽なしで接地部が浮いて見える」。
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
uniform float uLoop;         // ループ秒数(6)
uniform float uOn;           // 1 = 隅や接地部が暗くなり存在感が出る / 0 = 遮蔽なしで接地部が浮いて見える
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
float sceneSdf(vec2 q) {
  float d = length(q - vec2(-0.28, -0.08)) - 0.20;
  d = min(d, length(q - vec2(0.30, -0.16)) - 0.12);
  vec2 b = abs(q - vec2(0.58, -0.12)) - vec2(0.14, 0.16);
  d = min(d, max(b.x, b.y));
  return d;
}
vec3 shade(vec2 uv, float ph, float on) {
  vec2 p = (uv - 0.5) * vec2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float d = sceneSdf(p);
    float ao = 1.0;
    vec2 n = vec2(0.0, 1.0);
    for (int i = 1; i <= 5; i++) {
      float fi = float(i);
      float dist = fi * 0.055;
      float sd = sceneSdf(p + n * dist);
      ao -= clamp((dist - sd) / dist, 0.0, 1.0) * 0.16;
    }
    ao = clamp(ao, 0.15, 1.0);
    vec3 col = mix(vec3(0.55, 0.62, 0.72), vec3(0.82, 0.88, 0.94), uv.y);
    float ground = step(p.y, -0.28);
    vec3 surf = mix(vec3(0.66, 0.62, 0.56), vec3(0.78, 0.74, 0.68), uv.x);
    col = mix(col, surf * mix(1.0, ao, on), ground);
    float obj = smoothstep(0.008, -0.008, d);
    col = mix(col, vec3(0.72, 0.42, 0.30) * (0.7 + 0.3 * uv.y), obj * step(-0.28, p.y));
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
