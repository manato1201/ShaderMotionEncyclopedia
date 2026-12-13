// 水底の光の網(コースティクス)
// 重ねたノイズの勾配の長さが小さい所に光が集まる、という近似で明るい筋を出す。
// 水底の板に貼る。uv は板の 0..1。

//== vertex ==
varying vec2 vUv;
varying vec3 vNormalW;
varying float vDepth;

void main() {
  vUv = uv;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime;    // 秒
uniform float uScale;   // 網の細かさ
uniform float uGain;    // 筋の明るさ
uniform float uOn;      // 比較用: 0 = 一様な明るさ
uniform float uLoop;    // ループ秒数
uniform vec3 uBaseColor;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec2 vUv;
varying vec3 vNormalW;
varying float vDepth;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = mix(hash(i), hash(i + vec2(1, 0)), u.x);
  float b = mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x);
  return mix(a, b, u.y);
}

// 2 層のノイズを時間でずらし、勾配が小さいほど大きくなる値で筋を作る
float caustic(vec2 p, float t) {
  float n1 = vnoise(p + vec2(t * 0.35, t * 0.21));
  float n2 = vnoise(p * 1.7 - vec2(t * 0.27, t * 0.31));
  float e = 0.08;
  float gx = vnoise(p + vec2(e, 0.0) + vec2(t * 0.35, t * 0.21)) - n1;
  float gy = vnoise(p + vec2(0.0, e) + vec2(t * 0.35, t * 0.21)) - n1;
  float grad = length(vec2(gx, gy)) / e;
  float web = pow(clamp(1.0 - grad * 0.8, 0.0, 1.0), 10.0);
  return web * (0.55 + 0.45 * n2);
}

void main() {
  vec3 N = normalize(vNormalW);
  float ndl = max(dot(N, uLightDir), 0.0);
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 col = uBaseColor * (ambient + uLightColor * ndl) / 3.14159265;
  // ループの頭と尻で絵が一致するよう、1 周前と混ぜる
  float tt = mod(uTime, uLoop);
  float web = mix(caustic(vUv * uScale, tt), caustic(vUv * uScale, tt - uLoop), tt / uLoop);
  col += uLightColor * web * uGain * uOn;
  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
