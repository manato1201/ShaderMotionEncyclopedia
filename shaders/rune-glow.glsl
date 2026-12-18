// ルーン文字の発光
// 石碑に刻まれたルーン文字(線分の SDF で描く 8 種の字形)が、波のように順に光る。
// 刻みは暗い溝として常に見え、uOn = 1 で溝の芯が青白く発光して周囲ににじむ。uOn = 0 は刻みだけ。
// 光の波は 1 周期/ループで左上から右下へ流れる。
// Three.js の ShaderMaterial 用。position・uv と行列は Three.js が渡す。

//== vertex ==
varying vec2 vUv;
varying float vDepth;
void main() {
  vUv = uv;
  vec4 view = modelViewMatrix * vec4(position, 1.0);
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime;
uniform float uLoop;
uniform float uOn;
uniform float uGlow;     // 発光の強さ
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

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 345.45));
  p += dot(p, p + 34.345);
  return fract(p.x * p.y);
}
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
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + vec2(11.7, 5.3);
    a *= 0.5;
  }
  return v;
}

float segDist(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}
// ルーン 1 文字。p は字の枠内 (-0.5..0.5)、kind 0..7 で枝の付き方が変わる
float rune(vec2 p, float kind) {
  float d = segDist(p, vec2(-0.16, -0.42), vec2(-0.16, 0.42));   // 縦の幹
  if (kind < 0.5) {          // 上向きの枝 2 本
    d = min(d, segDist(p, vec2(-0.16, 0.30), vec2(0.22, 0.44)));
    d = min(d, segDist(p, vec2(-0.16, 0.02), vec2(0.22, 0.16)));
  } else if (kind < 1.5) {   // 下向きの枝 2 本
    d = min(d, segDist(p, vec2(-0.16, 0.42), vec2(0.22, 0.18)));
    d = min(d, segDist(p, vec2(-0.16, 0.14), vec2(0.22, -0.10)));
  } else if (kind < 2.5) {   // 三角の枝
    d = min(d, segDist(p, vec2(-0.16, 0.34), vec2(0.24, 0.10)));
    d = min(d, segDist(p, vec2(0.24, 0.10), vec2(-0.16, -0.14)));
  } else if (kind < 3.5) {   // クロス
    d = min(d, segDist(p, vec2(-0.16, 0.26), vec2(0.24, -0.06)));
    d = min(d, segDist(p, vec2(-0.16, -0.06), vec2(0.24, 0.26)));
  } else if (kind < 4.5) {   // 上に山形
    d = min(d, segDist(p, vec2(-0.16, 0.42), vec2(0.22, 0.20)));
    d = min(d, segDist(p, vec2(0.22, 0.20), vec2(-0.16, -0.02)));
    d = min(d, segDist(p, vec2(-0.16, -0.20), vec2(0.22, -0.38)));
  } else if (kind < 5.5) {   // 枝 1 本と点
    d = min(d, segDist(p, vec2(-0.16, 0.18), vec2(0.24, 0.40)));
    d = min(d, length(p - vec2(0.10, -0.22)) - 0.045);
  } else if (kind < 6.5) {   // 菱形
    d = min(d, segDist(p, vec2(-0.16, 0.30), vec2(0.16, 0.06)));
    d = min(d, segDist(p, vec2(0.16, 0.06), vec2(-0.16, -0.18)));
    d = min(d, segDist(p, vec2(-0.16, -0.18), vec2(-0.40, 0.06)));
    d = min(d, segDist(p, vec2(-0.40, 0.06), vec2(-0.16, 0.30)));
  } else {                   // ジグザグ
    d = min(d, segDist(p, vec2(-0.16, 0.42), vec2(0.20, 0.18)));
    d = min(d, segDist(p, vec2(0.20, 0.18), vec2(-0.16, -0.06)));
    d = min(d, segDist(p, vec2(-0.16, -0.06), vec2(0.20, -0.34)));
  }
  return d;
}
void main() {
  float phase = uTime / uLoop * TAU;
  vec2 uv = vUv;
  // 石の地: fbm の濃淡+ひび
  float stone = 0.55 + 0.45 * fbm(uv * vec2(6.0, 8.0));
  vec3 col = vec3(0.16, 0.17, 0.19) * stone;
  col *= 0.85 + 0.3 * uv.y;
  float crack = smoothstep(0.015, 0.0, abs(fbm(uv * 3.0 + 9.1) - 0.5));
  col *= 1.0 - crack * 0.35;
  // 枠の溝
  vec2 fr = min(uv, 1.0 - uv);
  float frame = smoothstep(0.012, 0.004, abs(min(fr.x * 0.79, fr.y) - 0.045));
  // 文字の格子 4 列 × 5 行
  vec2 grid = vec2(4.0, 5.0);
  vec2 cellUv = uv * grid;
  vec2 cell = floor(cellUv);
  vec2 p = fract(cellUv) - 0.5;
  p.x *= 0.79;  // 石碑の縦横比に合わせる
  float kind = floor(hash21(cell * 1.7 + 3.3) * 8.0);
  float d = rune(p, kind);
  float groove = smoothstep(0.055, 0.030, d);          // 刻みの溝
  float core = smoothstep(0.028, 0.008, d);            // 発光の芯
  float halo = exp(-d * 14.0);                          // にじみ
  // 光の波: 左上から右下へ 1 周期で流れる
  float order = (cell.x + (4.0 - cell.y) * 0.8) / 7.2;
  float wave = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(phase - order * TAU), 3.0);
  float pulse = 0.85 + 0.15 * sin(phase * 4.0);
  col *= 1.0 - groove * 0.55 - frame * 0.4;             // 溝は影になる
  vec3 glowCol = mix(vec3(0.25, 0.85, 1.0), vec3(0.65, 0.95, 1.0), core);
  col += glowCol * (core * 1.6 + halo * 0.35 + frame * 0.25) * wave * pulse * uGlow * uOn;
  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
