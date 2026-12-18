// 水中の光
// 背景の板の uv に対して、深さのグラデーションの上に、斜めの帯を重ねた光の柱と、
// 底側の sin 干渉による光の網目(コースティクス)を足す。uOn = 0 では濁った青だけ。
// 時間は位相 phase = uTime / uLoop * 2π で使い、係数はすべて整数倍なのでループの頭と尻が一致する。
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
uniform float uOn;           // 1 = 光の柱あり / 0 = 濁った青だけ(比較用)
uniform float uRayIntensity; // 光の柱の明るさ(1.1)
uniform float uCaustic;      // 底の網目の明るさ(0.9)
uniform vec3 uColorTop;      // 水面側の明るい青緑
uniform vec3 uColorDeep;     // 深い側の濃い青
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

// 光の柱 1 本分。斜め座標 s の帯を、幅の違う sin の重なりで崩す
float rays(vec2 uv, float phase) {
  float s = uv.x * 1.35 + uv.y * 0.42;              // 柱の傾き(右上から左下へ)
  float band = 0.5 + 0.5 * sin(s * TAU * 7.0 + 1.7 * sin(s * TAU * 2.0 - phase) + phase * 2.0);
  band = pow(band, 3.0);
  float band2 = 0.5 + 0.5 * sin(s * TAU * 13.0 - phase * 3.0 + 2.0 * sin(uv.y * TAU - phase));
  band += 0.35 * pow(band2, 4.0);
  float vertical = smoothstep(0.0, 0.55, uv.y);     // 底では散って弱く、水面側で明るい
  float side = smoothstep(0.0, 0.18, uv.x) * (1.0 - smoothstep(0.85, 1.0, uv.x));
  return band * vertical * side;
}

// 底の光の網目: 3 方向の sin 干渉を pow で締める
float caustics(vec2 uv, float phase) {
  vec2 p = uv * vec2(14.0, 8.0);
  float v = sin(p.x + phase * 2.0) + sin(p.y - phase * 3.0)
          + sin((p.x + p.y) * 0.7 + phase) + sin(length(p - vec2(7.0, 1.0)) * 1.4 - phase * 2.0);
  v = pow(clamp(1.0 - abs(v) * 0.28, 0.0, 1.0), 6.0);
  return v * (1.0 - smoothstep(0.05, 0.42, uv.y));  // 底側だけ
}

void main() {
  float phase = uTime / uLoop * TAU;
  // 深さのグラデーション+水面の明るい帯
  vec3 col = mix(uColorDeep, uColorTop, pow(vUv.y, 1.4));
  col += uLightColor * 0.10 * smoothstep(0.86, 1.0, vUv.y);
  float r = rays(vUv, phase) * uRayIntensity;
  float c = caustics(vUv, phase) * uCaustic;
  col += (vec3(0.75, 1.0, 0.92) * r * 0.26 + vec3(0.85, 1.0, 0.95) * c * 0.22) * uOn;
  // 周辺減光で視線を中央へ
  vec2 d = vUv - 0.5;
  col *= 1.0 - 0.35 * dot(d, d) * 2.2;
  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
