// MSDF文字(拡大しても角が鋭い)(GLSL)
// 芯の計算: 輪郭までの距離を3チャンネルに分け、中央値(median)で復元して角の鋭さを保つ。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「拡大しても角と払いが鋭いままになる」、on = 0 が「通常の距離場では角が丸まり輪郭がぼける」。
// 近似の明記: 文字は線分の集まりで模式化し、3群の距離をRGBチャンネルに見立てる。復元の中央値式 max(min(r,g),min(max(r,g),b)) は実物と同じ。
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
uniform float uOn;           // 1 = 拡大しても角と払いが鋭いままになる / 0 = 通常の距離場では角が丸まり輪郭がぼける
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
float glyphDist(vec2 q, float group) {
  float d = 10.0;
  if (group < 0.5) {
    d = min(d, segd(q, vec2(-0.34, 0.30), vec2(0.34, 0.30)) - 0.045);
    d = min(d, segd(q, vec2(0.0, 0.38), vec2(0.0, -0.36)) - 0.045);
  } else if (group < 1.5) {
    d = min(d, segd(q, vec2(0.0, 0.16), vec2(-0.36, -0.30)) - 0.045);
    d = min(d, segd(q, vec2(-0.20, 0.02), vec2(0.22, 0.02)) - 0.040);
  } else {
    d = min(d, segd(q, vec2(0.0, 0.16), vec2(0.36, -0.32)) - 0.045);
    d = min(d, segd(q, vec2(-0.12, 0.40), vec2(0.14, 0.40)) - 0.040);
  }
  return d;
}
vec3 shade(vec2 uv, float ph, float on) {
  vec2 p = (uv - 0.5) * vec2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float zoom = mix(1.0, 1.95, tri);
    vec2 q = p / zoom + vec2(0.0, 0.02);
    float d1 = glyphDist(q, 0.0);
    float d2 = glyphDist(q, 1.0);
    float d3 = glyphDist(q, 2.0);
    float med = max(min(d1, d2), min(max(d1, d2), d3));
    float single = min(d1, min(d2, d3));
    float dist = mix(single, med, on);
    float aa = 0.012 / zoom + 0.004;
    float alpha = smoothstep(aa, -aa, dist);
    vec3 col = mix(vec3(0.93, 0.91, 0.86), vec3(0.10, 0.10, 0.13), alpha);
    col = mix(col, vec3(0.85, 0.30, 0.25), smoothstep(0.006, 0.002, abs(dist)) * 0.55);
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
