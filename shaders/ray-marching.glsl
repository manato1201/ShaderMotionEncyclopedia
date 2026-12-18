// レイマーチング
// 球・箱・輪の距離関数を滑らかに合体させ、光線を進めて面を求め、勾配の法線と影のマーチで陰影をつける。
// ph はループ内の位置(0..1)。時間の係数はすべて整数周期なので、頭と尻で絵が一致する。
// on = 0 が比較の「影のない平たい形」、on = 1 が「影のある立体」。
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
uniform float uLoop;         // ループ秒数(10)
uniform float uOn;           // 1 = 影のある立体 / 0 = 影のない平たい形(比較用)
uniform float uStepCount;  // マーチの歩数(48)
uniform float uShadowSoft;  // 影の柔らかさ(0.6)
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


float sdBox(vec3 p) {
  float dx = abs(p.x) - 0.42;
  float dy = abs(p.y) - 0.42;
  float dz = abs(p.z) - 0.42;
  float ox = max(dx, 0.0);
  float oy = max(dy, 0.0);
  float oz = max(dz, 0.0);
  float outside = sqrt(ox * ox + oy * oy + oz * oz);
  float inside = min(max(dx, max(dy, dz)), 0.0);
  return outside + inside;
}
float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
vec2 mapScene(vec3 p) {
  float floorD = p.y + 0.85;
  float sphereD = length(p - vec3(-0.45, 0.05, 0.0)) - 0.55;
  float boxD = sdBox(p - vec3(0.48, -0.18, 0.10));
  vec3 tp = p - vec3(0.05, 0.62, -0.15);
  float torusD = length(vec2(length(vec2(tp.x, tp.z)) - 0.42, tp.y)) - 0.16;
  float blobD = length(p - vec3(-0.95, 0.55, 0.25)) - 0.34;
  float blob2D = length(p - vec3(0.95, 0.38, -0.30)) - 0.28;
  float d = smin(sphereD, boxD, 0.48);
  d = smin(d, torusD, 0.42);
  d = smin(d, blobD, 0.45);
  d = smin(d, blob2D, 0.40);
  float id = 1.0;
  if (floorD < d) { d = floorD; id = 0.0; }
  return vec2(d, id);
}
vec3 calcNormal(vec3 p) {
  float e = 0.002;
  float d = mapScene(p).x;
  float dx = mapScene(p + vec3(e, 0.0, 0.0)).x - d;
  float dy = mapScene(p + vec3(0.0, e, 0.0)).x - d;
  float dz = mapScene(p + vec3(0.0, 0.0, e)).x - d;
  return normalize(vec3(dx, dy, dz));
}

vec3 shade(vec2 uv, float ph, float on, float stepCount, float shadowSoft) {
  vec2 p = (uv - 0.5) * vec2(1.78, 1.0);
  float ang = ph * TAU;
  // カメラが立体のまわりを回る
  vec3 ro = vec3(sin(ang) * 3.4, 1.15 + 0.35 * sin(ang * 2.0), cos(ang) * 3.4);
  vec3 fw = normalize(vec3(0.0, -0.05, 0.0) - ro);
  vec3 rt = normalize(cross(fw, vec3(0.0, 1.0, 0.0)));
  vec3 up = cross(rt, fw);
  vec3 rd = normalize(fw * 1.55 + rt * p.x + up * p.y);
  // 空
  vec3 col = mix(vec3(0.10, 0.12, 0.16), vec3(0.32, 0.42, 0.55), clamp(rd.y * 1.6 + 0.45, 0.0, 1.0));
  // マーチ: 距離関数の値だけ進む
  float t = 0.0;
  float hitId = -1.0;
  float steps = floor(stepCount + 0.5);
  float fi = 0.0;
  for (int i = 0; i < 80; i++) {
    fi += 1.0;
    if (fi > steps) { break; }
    vec2 h = mapScene(ro + rd * t);
    if (h.x < 0.0015) { hitId = h.y; break; }
    t += h.x * 0.92;
    if (t > 12.0) { break; }
  }
  if (hitId >= 0.0) {
    vec3 pos = ro + rd * t;
    vec3 n = calcNormal(pos);
    vec3 albedo = vec3(0.85, 0.45, 0.25);
    if (hitId < 0.5) {
      float checker = frc(floor(pos.x) * 0.5 + floor(pos.z) * 0.5) * 2.0;
      albedo = mix(vec3(0.30, 0.32, 0.36), vec3(0.55, 0.57, 0.60), clamp(checker, 0.0, 1.0));
    }
    vec3 flatCol = albedo * 0.75;
    // 光と影のマーチ
    vec3 lig = normalize(vec3(0.55, 0.85, 0.35));
    float dif = clamp(dot(n, lig), 0.0, 1.0);
    float shadow = 1.0;
    float st = 0.03;
    for (int i = 0; i < 24; i++) {
      float h = mapScene(pos + n * 0.01 + lig * st).x;
      shadow = min(shadow, (0.5 + shadowSoft * 14.0) * h / st);
      st += clamp(h, 0.02, 0.25);
      if (st > 3.5) { break; }
    }
    shadow = clamp(shadow, 0.0, 1.0);
    vec3 hv = normalize(lig - rd);
    float spec = pow(clamp(dot(n, hv), 0.0, 1.0), 42.0) * 0.55;
    float fres = pow(1.0 - clamp(dot(n, -rd), 0.0, 1.0), 3.0);
    vec3 lit = albedo * (0.22 + 0.95 * dif * shadow) + vec3(1.0, 0.95, 0.88) * spec * shadow;
    lit += vec3(0.35, 0.50, 0.70) * fres * 0.35;
    lit = mix(lit, vec3(0.32, 0.42, 0.55), 1.0 - exp(-t * 0.045));
    col = mix(flatCol, lit, on);
  }
  return col;
}

void main() {
  float ph = frc(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn, uStepCount, uShadowSoft);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.35);
  gl_FragColor = vec4(col, 1.0);
}
