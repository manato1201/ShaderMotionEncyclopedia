// 水面の波紋(広がって消える輪)(インスタンス/頂点シェーダー)
// 水盤の円盤上で、3 か所の中心からの距離 d と位相から輪の強さ exp(-((d-r)/幅)²) を作る。
// r は 3 秒で 0 から 1.5m へ広がり、広がるほど弱くなる。頂点で高さ、フラグメントで明るさに使う。off は平らな水面。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 位置は番号と uTime だけの閉じた式で決める(前フレームの状態を持たない)。寿命・周期はループ秒数の約数にして頭と尻をつなぐ。

//== vertex ==
uniform float uTime;
uniform float uLoop;
uniform float uOn;        // 比較用: 1 = 技法あり / 0 = なし
uniform float uRingWidth;       // 輪の幅(m)
uniform float uAmp;       // 波の高さと明るさ(m)
uniform vec3 uColorA;
uniform vec3 uColorB;

varying vec3 vColor;
varying vec3 vNormalW;
varying vec3 vLocal;
varying vec2 vUv;
varying float vAlpha;
varying float vGlow;
varying float vDepth;
varying vec3 vPosW;

float hash11(float x) { return fract(sin(x * 91.3458) * 47453.5453); }
vec3 basisZ(vec3 dir, vec3 v) { // ローカル z を dir へ向ける
  vec3 f = normalize(dir);
  vec3 up = abs(f.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
  vec3 r = normalize(cross(up, f));
  vec3 u = cross(f, r);
  return r * v.x + u * v.y + f * v.z;
}
vec3 basisY(vec3 dir, vec3 v) { // ローカル y を dir へ向ける(円錐用)
  vec3 f = normalize(dir);
  vec3 up = abs(f.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
  vec3 r = normalize(cross(up, f));
  vec3 u = cross(f, r);
  return r * v.x + f * v.y + u * v.z;
}
vec3 rotX(vec3 v, float a) {
  float c = cos(a), s = sin(a);
  return vec3(v.x, c * v.y - s * v.z, s * v.y + c * v.z);
}
vec3 rotZ(vec3 v, float a) {
  float c = cos(a), s = sin(a);
  return vec3(c * v.x - s * v.y, s * v.x + c * v.y, v.z);
}
float ripple(vec2 p, float t) {
  float sum = 0.0;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    vec2 c = vec2(sin(fi * 2.4) * 0.8, cos(fi * 1.9) * 0.6);
    float ph = fract(t / 3.0 + fi / 3.0);
    float d = length(p - c);
    float r = ph * 1.5;
    sum += exp(-pow((d - r) / uRingWidth, 2.0)) * (1.0 - ph);
  }
  return sum;
}
void main() {
  float id = float(gl_InstanceID);
  vec3 center = vec3(0.0);
  vec3 local = position;
  vec3 nrm = normal;
  vec3 col = uColorA;
  float alpha = 1.0;
  float glow = 0.0;
  vLocal = position;
  vUv = uv;
  float rip = ripple(position.xz, uTime) * uOn;
  center = vec3(0.0, 0.66, 0.0);
  local = position + vec3(0.0, rip * uAmp, 0.0);
  col = uColorA;
  glow = rip * uAmp * 18.0;
  vLocal = position;
  vColor = col;
  vAlpha = alpha;
  vGlow = glow;
  vNormalW = normalize(mat3(modelMatrix) * nrm);
  vec4 world = modelMatrix * vec4(center + local, 1.0);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  vPosW = world.xyz;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime;
uniform float uOn;
uniform float uRingWidth;
uniform float uAmp;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec3 vColor;
varying vec3 vNormalW;
varying vec3 vLocal;
varying vec2 vUv;
varying float vAlpha;
varying float vGlow;
varying float vDepth;
varying vec3 vPosW;

float hash21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

float waveHeight(vec2 p, float t) {
  float sum = 0.0;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    vec2 c = vec2(sin(fi * 2.4) * 0.8, cos(fi * 1.9) * 0.6);
    float ph = fract(t / 3.0 + fi / 3.0);
    float x = (length(p - c) - ph * 1.5) / uRingWidth;
    sum += exp(-x * x * 0.35) * cos(x * 2.6) * (1.0 - ph) * smoothstep(0.0, 0.08, ph);
  }
  return sum;
}
float cellHash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
// 水底の石(位置だけで決まる)
vec3 pebbles(vec2 p) {
  vec2 g = p * 5.0;
  vec2 ip = floor(g);
  vec2 fp = fract(g);
  float best = 9.0;
  float tone = 0.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 cell = vec2(float(i), float(j));
      vec2 o = vec2(cellHash(ip + cell), cellHash(ip + cell + 7.1));
      float d = length(cell + o - fp);
      if (d < best) { best = d; tone = cellHash(ip + cell + 3.7); }
    }
  }
  vec3 stone = mix(vec3(0.10, 0.14, 0.13), vec3(0.42, 0.40, 0.31), tone);
  return stone * (1.15 - smoothstep(0.25, 0.75, best) * 0.75);
}
vec3 waterSurface(vec2 p, vec3 worldPos, vec3 V) {
  float e = 0.02;
  float amp = uAmp * uOn * 0.55;
  float h = waveHeight(p, uTime) * uOn;
  vec2 slope = vec2(waveHeight(p + vec2(e, 0.0), uTime) - h, waveHeight(p + vec2(0.0, e), uTime) - h) / e * amp;
  vec3 N = normalize(vec3(-slope.x, 1.0, -slope.y));
  vec3 floorCol = pebbles(p - slope * 0.35 - V.xz / max(V.y, 0.3) * 0.12);
  vec3 deep = mix(floorCol * vec3(0.45, 0.95, 1.0), vec3(0.010, 0.10, 0.13), 0.45 + 0.25 * smoothstep(0.6, 1.75, length(p)));
  vec3 r = reflect(-V, N);
  vec3 sky = mix(vec3(0.05, 0.07, 0.09), vec3(0.42, 0.56, 0.72), smoothstep(0.1, 0.95, r.y));
  sky += vec3(1.7, 1.75, 1.8) * smoothstep(0.93, 0.985, dot(r, normalize(vec3(-0.35, 0.8, -0.5))));
  float fres = 0.05 + 0.95 * pow(1.0 - max(dot(N, V), 0.0), 4.0);
  vec3 col = mix(deep, sky, clamp(fres + abs(slope.x + slope.y) * 0.25, 0.0, 1.0));
  col += vec3(0.55, 0.75, 0.8) * pow(max(dot(r, normalize(uLightDir)), 0.0), 60.0);
  col += vec3(0.12, 0.22, 0.24) * clamp(h, 0.0, 1.0);
  return col;
}
void main() {
  if (length(vLocal.xz) > 1.75) discard;
  vec3 col = waterSurface(vLocal.xz, vPosW, normalize(cameraPosition - vPosW));
  float alpha = 1.0;
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, alpha);
}
