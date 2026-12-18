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

// 動く母点の細胞の境目に光が集まる。母点はループ 1 周で元の位置へ戻る
vec2 cellPoint(vec2 c, float ph) {
  vec2 h = vec2(fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453), fract(sin(dot(c, vec2(269.5, 183.3))) * 43758.5453));
  return 0.5 + 0.38 * sin(ph + 6.2831853 * h);
}
float cellEdge(vec2 p, float ph) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float f1 = 8.0, f2 = 8.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 g = vec2(float(x), float(y));
      float d = length(g + cellPoint(i + g, ph) - f);
      if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) { f2 = d; }
    }
  }
  return f2 - f1;
}
float caustic(vec2 p, float t) {
  float ph = t / uLoop * 6.2831853;
  vec2 warp = vec2(sin(p.y * 1.7 + ph), cos(p.x * 1.5 - ph)) * 0.18;
  float a = pow(1.0 - smoothstep(0.0, 0.3, cellEdge(p + warp, ph)), 3.0);
  float b = pow(1.0 - smoothstep(0.0, 0.36, cellEdge(p * 1.63 - warp + 7.3, -ph)), 3.0);
  return a * 1.5 + b * 0.55 + a * b * 2.0;
}

void main() {
  vec3 N = normalize(vNormalW);
  float ndl = max(dot(N, uLightDir), 0.0);
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 col = uBaseColor * (ambient + uLightColor * ndl) / 3.14159265;
  float web = caustic(vUv * uScale, uTime);
  // 砂の底: 粒と風紋
  float grain = vnoise(vUv * 260.0);
  float ridge = sin(vUv.y * 90.0 + vnoise(vUv * 6.0) * 9.0);
  col *= 0.9 + 0.16 * grain + 0.07 * ridge;
  col += uLightColor * vec3(0.75, 0.95, 1.0) * web * uGain * uOn;
  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
