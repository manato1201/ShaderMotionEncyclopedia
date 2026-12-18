// スライム(GLSL)
// 頂点で体積保存の潰れ、フラグメントでフレネル+内部気泡。off は硬い不透明な球。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// 時間の係数はループ 4s の整数周期にそろえ、頭と尻で絵が一致する。

//== vertex ==
uniform float uTime;
uniform float uLoop;
uniform float uOn;      // 比較用: 1 = 効果あり / 0 = なし
uniform float uAmount;  // 柔らかさ
varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vLocal;
varying vec3 vPosW;
varying float vDepth;

void main() {
  vec3 pos = position;
  vec3 nrm = normal;
  float ph = fract(uTime / uLoop * 2.0);
  float squash = sin(ph * 6.2831853) * 0.18 * uAmount * uOn;
  pos.y *= 1.0 - squash;
  float widen = 1.0 + squash * 0.55;
  pos.x *= widen;
  pos.z *= widen;
  pos.y += abs(sin(ph * 3.14159265)) * 0.22 * uOn;
  vUv = uv;
  vLocal = position;
  vNormalW = normalize(mat3(modelMatrix) * nrm);
  vec4 world = modelMatrix * vec4(pos, 1.0);
  vPosW = world.xyz;
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime;
uniform float uLoop;
uniform float uOn;
uniform float uAmount;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vLocal;
varying vec3 vPosW;
varying float vDepth;

float hash21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1, 0)), f.x),
             mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = p * 2.03 + 11.7; a *= 0.5; }
  return s;
}

void main() {
  float t = uTime;
  float on = uOn;
  vec2 uv = vUv;
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  vec4 result = vec4(0.0, 0.0, 0.0, 1.0);
  vec3 L = normalize(uLightDir);
  float ndl = clamp(dot(N, L) * 0.5 + 0.5, 0.0, 1.0);
  float fres = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.5);
  float bubbles = fbm(vLocal.xy * 6.0 + vec2(0.0, -t / uLoop * 2.0));
  float bubbleDots = smoothstep(0.68, 0.78, vnoise(vLocal.xy * 14.0 + vLocal.z * 5.0));
  vec3 body = mix(uColorB, uColorA, ndl * 0.75 + bubbles * 0.35);
  body += vec3(0.75, 1.0, 0.85) * bubbleDots * 0.35 * on;
  vec3 spec = uLightColor * pow(clamp(dot(reflect(-L, N), V), 0.0, 1.0), 60.0) * 0.9;
  vec3 col = body * (0.45 + 0.55 * ndl) + spec;
  col += mix(uColorA, vec3(0.85, 1.0, 0.9), 0.5) * fres * 0.85 * on;
  float alpha = mix(1.0, 0.82, on);
  vec3 hard = mix(vec3(0.30, 0.34, 0.30), vec3(0.45, 0.50, 0.45), ndl);
  col = mix(hard * (0.4 + 0.6 * ndl) + spec * 0.3, col, on);
  result = vec4(col, alpha);
  col = result.rgb;
  alpha = result.a;
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.6);
  gl_FragColor = vec4(col, alpha);
}
