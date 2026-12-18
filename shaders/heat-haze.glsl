// 熱波のゆらぎ
// 夏の景色(空・山・建物・路面)を板に描き、地平線の上下だけ横へずらして陽炎にする。
// ずらしの時間係数は整数周期なので 6 秒で頭と尻が一致する。uOn = 0 では揺れない。
// Three.js の ShaderMaterial 用。光と霧の uniform は舞台と共通。

//== vertex ==
varying vec2 vLocal;
varying vec2 vUv;
varying vec3 vPos;
varying vec3 vNormalW;
varying vec3 vWorldPos;
varying float vDepth;
void main() {
  vLocal = position.xy;
  vUv = uv;
  vPos = position;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorldPos = world.xyz;
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime;  // 秒
uniform float uLoop;  // ループ秒数(6)
uniform float uOn;  // 比較用: 1 = 揺れる / 0 = 静止
uniform float uStrength;  // ゆらぎの強さ
uniform vec3 uLightDir;  // 光へ向かう向き(ワールド)
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec2 vLocal;
varying vec2 vUv;
varying vec3 vPos;
varying vec3 vNormalW;
varying vec3 vWorldPos;
varying float vDepth;

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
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
    p = p * 2.03 + 17.1;
    a *= 0.5;
  }
  return v / 0.9375;
}
vec3 applyFog(vec3 col, float depth) {
  float f = clamp((depth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  return mix(col, uFogColor, f);
}

vec3 scene(vec2 p) {
  // p: x -1.6..1.6 / y -0.9..0.9。夏の昼: 空・山・建物・路面
  vec3 sky = mix(vec3(0.85, 0.93, 0.98), vec3(0.45, 0.72, 0.92), smoothstep(0.05, 0.9, p.y));
  float sun = smoothstep(0.22, 0.05, length(p - vec2(0.95, 0.58)));
  sky += vec3(1.0, 0.9, 0.6) * sun * 0.8;
  float ridge = 0.18 + 0.16 * fbm(vec2(p.x * 1.6 + 3.0, 0.0));
  vec3 col = sky;
  col = mix(col, vec3(0.35, 0.48, 0.55), smoothstep(ridge, ridge - 0.02, p.y));
  // 建物: 横に並ぶ箱の列(高さは場所で決まる)
  float bx = floor((p.x + 1.6) / 0.32);
  float bh = 0.12 + hash21(vec2(bx, 4.0)) * 0.3;
  float inBuilding = step(abs(fract((p.x + 1.6) / 0.32) - 0.5), 0.38) * step(0.0, p.y) * step(p.y, bh);
  vec3 building = vec3(0.55, 0.58, 0.62) * (0.8 + 0.4 * hash21(vec2(bx, 9.0)));
  float win = step(0.6, fract(p.x * 22.0)) * step(0.5, fract(p.y * 26.0));
  building = mix(building, vec3(0.2, 0.3, 0.42), win * 0.7);
  col = mix(col, building, inBuilding);
  // 路面: 手前ほど暗く、中央線が奥へ伸びる
  float road = smoothstep(0.02, -0.02, p.y);
  vec3 asphalt = mix(vec3(0.32, 0.33, 0.36), vec3(0.16, 0.17, 0.19), smoothstep(0.0, -0.9, p.y));
  float lane = step(abs(p.x), 0.012 + (-p.y) * 0.05) * step(0.5, fract(-p.y * 3.0));
  asphalt = mix(asphalt, vec3(0.95, 0.9, 0.7), lane * 0.85);
  col = mix(col, asphalt, road);
  return col;
}
void main() {
  vec2 p = vLocal;
  float ph = uTime / uLoop;
  // 地平線(y=0)の上下だけ効く包絡。上昇する層の模様で横へずらす(整数周期)
  float envelope = exp(-abs(p.y - 0.05) * 4.5);
  float wobble = sin(p.y * 46.0 - ph * 18.8496 + sin(p.x * 9.0 + ph * 12.5664) * 2.2)
               + 0.6 * sin(p.y * 83.0 - ph * 31.4159 + p.x * 17.0);
  vec2 q = p + vec2(wobble * uStrength * envelope * uOn, 0.0);
  vec3 col = scene(q);
  col = applyFog(col, vDepth);
  gl_FragColor = vec4(col, 1.0);
}

