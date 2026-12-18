// レーザービーム
// 細い円柱の表面に、法線と視線の角度から芯の白さと縁の色を与え、加算で光の線にする。
// 明滅の時間係数は整数周期なので 4 秒で頭と尻が一致する。uOn = 0 では消える。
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
uniform float uLoop;  // ループ秒数(4)
uniform float uOn;  // 比較用: 1 = 発射 / 0 = 停止
uniform float uIntensity;  // 光の強さ
uniform vec3 uBeamColor;  // 縁の色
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

void main() {
  // 円柱の表面: 法線と視線の角度で芯と縁を決める。真横を向いた面ほど芯が白い
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vWorldPos);
  float facing = abs(dot(N, V));
  float ph = uTime / uLoop;
  float flicker = 0.88 + 0.12 * sin(ph * 50.2655) + 0.05 * sin(ph * 87.9646 + 1.3);
  float core = pow(facing, 2.0);
  vec3 col = mix(uBeamColor, vec3(1.0), core) * uIntensity * flicker;
  float alpha = uOn * clamp(0.25 + 0.75 * core, 0.0, 1.0);
  if (alpha < 0.003) discard;
  gl_FragColor = vec4(col, alpha);
}

