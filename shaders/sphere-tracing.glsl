// スフィアトレーシング(SDFレイマーチング)(GLSL)
// 芯の計算: 距離場の値だけ一歩進むスフィアトレーシングでSDF形状を描く。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。on = 1 が「距離場の値だけ進み滑らかな表面になる」、on = 0 が「一定刻みで進み表面に段差と穴が出る」。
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
uniform float uLoop;         // ループ秒数(8)
uniform float uOn;           // 1 = 距離場の値だけ進み滑らかな表面になる / 0 = 一定刻みで進み表面に段差と穴が出る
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
float smin3(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
float sceneSdf3(vec3 q, float ph) {
  float ang = ph * TAU;
  float c = cos(ang);
  float s = sin(ang);
  vec3 r = vec3(c * q.x - s * q.z, q.y, s * q.x + c * q.z);
  float sphere = length(r - vec3(-0.45, 0.05, 0.0)) - 0.55;
  vec2 tq = vec2(length(vec2(r.x - 0.45, r.z)) - 0.42, r.y + 0.05);
  float torus = length(tq) - 0.20;
  vec3 bd = abs(r - vec3(0.05, -0.55, 0.1)) - vec3(0.55, 0.28, 0.40);
  float box = length(vec3(max(bd.x, 0.0), max(bd.y, 0.0), max(bd.z, 0.0)))
    + min(max(bd.x, max(bd.y, bd.z)), 0.0);
  return smin3(smin3(sphere, torus, 0.35), box, 0.30);
}
vec3 sdfNormal(vec3 q, float ph) {
  float e = 0.004;
  float dx = sceneSdf3(q + vec3(e, 0.0, 0.0), ph) - sceneSdf3(q - vec3(e, 0.0, 0.0), ph);
  float dy = sceneSdf3(q + vec3(0.0, e, 0.0), ph) - sceneSdf3(q - vec3(0.0, e, 0.0), ph);
  float dz = sceneSdf3(q + vec3(0.0, 0.0, e), ph) - sceneSdf3(q - vec3(0.0, 0.0, e), ph);
  return normalize(vec3(dx, dy, dz));
}
vec3 shade(vec2 uv, float ph, float on) {
  vec2 p = (uv - 0.5) * vec2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    vec3 ro = vec3(0.0, 0.15, 4.3);
    vec3 rd = normalize(vec3(p.x * 0.85, p.y * 0.85, -1.4));
    float t = 0.0;
    float hit = 0.0;
    vec3 pos = ro;
    for (int i = 0; i < 64; i++) {
      pos = ro + rd * t;
      float d = sceneSdf3(pos, ph);
      if (d < 0.002) { hit = 1.0; break; }
      if (t > 7.0) break;
      t += mix(0.055, max(d, 0.002), on);
    }
    vec3 col = mix(vec3(0.10, 0.12, 0.18), vec3(0.24, 0.28, 0.38), uv.y);
    if (hit > 0.5) {
      vec3 n = sdfNormal(pos, ph);
      float diff = clamp(dot(n, normalize(vec3(-0.5, 0.8, 0.6))), 0.0, 1.0);
      float fres = pow(1.0 - clamp(dot(n, -rd), 0.0, 1.0), 3.0);
      col = vec3(0.72, 0.45, 0.30) * (0.25 + 0.85 * diff) + vec3(0.45, 0.60, 0.85) * fres * 0.6;
    }
    return col;
 
}

void main() {
  float ph = fract(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.18);
  gl_FragColor = vec4(col, 1.0);
}
