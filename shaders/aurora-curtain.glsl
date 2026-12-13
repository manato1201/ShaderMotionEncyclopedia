// オーロラのカーテン
// 板の uv に対して、縦の筋(sin の重ね)に下端の波と高さ方向の包絡を掛け、
// 下は緑・上は紫寄りの色のグラデーションで光の幕にする。uAurora = 0 では星だけの暗い空。
// 時間は位相 phase = uTime / uLoop * 2π で使い、係数はすべて整数倍なのでループの頭と尻が一致する。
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
uniform float uLoop;         // ループ秒数(8)
uniform float uAurora;       // 1 = カーテンあり / 0 = 星だけの暗い空(比較用)
uniform float uIntensity;    // 幕の明るさ(1.6)
uniform float uRayFreq;      // 縦筋の細かさ(140)
uniform float uWaveAmp;      // 下端の波の振幅(0.10)
uniform vec3 uColorLow;      // 下端の緑
uniform vec3 uColorMid;      // 中ほどの青緑
uniform vec3 uColorHigh;     // 上の紫
uniform vec3 uLightDir;      // 光へ向かう向き(ワールド。空の淡い光の位置に使う)
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec2 vUv;
varying float vDepth;

const float TAU = 6.28318530718;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 345.45));
  p += dot(p, p + 34.345);
  return fract(p.x * p.y);
}

// 星: 格子ごとに 1 つ、位置と明るさをハッシュで決める。瞬きの時間係数 3 は整数周期
float stars(vec2 uv, float phase) {
  vec2 g = uv * vec2(220.0, 124.0);            // 板の縦横比に合わせ、格子をほぼ正方形にする
  vec2 cell = floor(g);
  vec2 f = fract(g) - 0.5;
  float rnd = hash21(cell);
  vec2 offs = vec2(hash21(cell + 17.17), hash21(cell + 43.43)) - 0.5;
  float d = length(f - offs * 0.7);
  float core = 1.0 - smoothstep(0.0, 0.09, d);
  float twinkle = 0.75 + 0.25 * sin(phase * 3.0 + rnd * TAU);
  return core * step(0.92, rnd) * (0.35 + 0.65 * fract(rnd * 7.31)) * twinkle;
}

// 幕 1 枚分。戻り値は (明るさ, 下端からの高さ h)
vec2 curtain(vec2 uv, float phase, float base, float shift) {
  // 下端の波: 横周期 2 と 5、時間係数 1 と −2(すべて整数周期)
  float edge = base
    + uWaveAmp * sin(uv.x * TAU * 2.0 + phase + shift)
    + uWaveAmp * 0.5 * sin(uv.x * TAU * 5.0 - phase * 2.0 + shift * 1.7);
  float h = uv.y - edge;
  // 高さの包絡: 下端で立ち上がり、上へ exp でゆっくり落ちる
  float env = smoothstep(0.0, 0.07, h) * exp(-max(h, 0.0) * 3.4);
  env *= 1.0 - smoothstep(0.82, 1.0, uv.y);     // 板の上端では消し切る
  float fringe = exp(-abs(h) * 24.0) * 0.55 * smoothstep(-0.01, 0.02, h); // 下端の明るい縁
  // 縦筋: 横位置を高さでずらして曲げ、細かい sin に緩い明暗の帯を重ねる
  float warp = 0.045 * sin(uv.y * 5.0 - phase + uv.x * TAU * 2.0 + shift);
  float rays = 0.5 + 0.5 * sin((uv.x + warp) * uRayFreq
    + 1.6 * sin(uv.x * TAU * 7.0 - phase * 2.0 + shift));
  rays = pow(rays, 1.8);
  float bands = 0.55 + 0.45 * sin(uv.x * TAU * 6.0 + phase
    + 1.8 * sin(uv.x * TAU * 2.0 - phase + shift));
  float side = smoothstep(0.0, 0.10, uv.x) * (1.0 - smoothstep(0.90, 1.0, uv.x));
  float b = (env + fringe) * side * (0.30 + 0.70 * rays) * bands;
  return vec2(b, h);
}

// 高さで引く色: 下は緑、中ほどは青緑、上は紫寄り
vec3 auroraColor(float h) {
  float g = clamp(h * 1.7, 0.0, 1.0);
  vec3 col = mix(uColorLow, uColorMid, smoothstep(0.0, 0.45, g));
  return mix(col, uColorHigh, smoothstep(0.45, 1.0, g));
}

void main() {
  float phase = uTime / uLoop * TAU;

  // 暗い空: 地平側と天頂側の色を混ぜ、光の向きに淡い光を置く
  vec3 col = mix(uGroundColor, uSkyColor, vUv.y) * 0.12 + vec3(0.004, 0.008, 0.020);
  vec2 glowPos = vec2(0.5 + 0.35 * uLightDir.x, 0.72);
  vec2 gd = (vUv - glowPos) * vec2(1.78, 1.0);
  col += uLightColor * exp(-dot(gd, gd) * 8.0) * 0.045;

  // 幕 2 枚: 手前は低く明るく、奥は高く薄く紫寄り
  vec2 c1 = curtain(vUv, phase, 0.30, 0.0);
  vec2 c2 = curtain(vUv, phase, 0.52, 2.1);
  c2.x *= 0.38;
  float bright = (c1.x + c2.x) * uIntensity * uAurora;

  // 星は幕の明るい所で沈める
  col += uLightColor * 0.35 * stars(vUv, phase) * (1.0 - 0.7 * clamp(bright, 0.0, 1.0));

  col += auroraColor(c1.y) * c1.x * uIntensity * uAurora;
  col += mix(auroraColor(c2.y), uColorHigh, 0.5) * c2.x * uIntensity * uAurora;

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
