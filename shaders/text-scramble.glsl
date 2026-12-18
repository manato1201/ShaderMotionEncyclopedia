// テキストスクランブル
// 看板の文字セルが記号の棒の組み合わせとして化け、左から順に確定していく様子を描く。
// ph はループ内の位置(0..1)。時間の係数はすべて整数周期なので、頭と尻で絵が一致する。
// on = 0 が比較の「ただ浮かび上がる文字」、on = 1 が「化けながら確定する文字」。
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
uniform float uLoop;         // ループ秒数(6) // @default 6
uniform float uOn;           // 1 = 化けながら確定する文字 / 0 = ただ浮かび上がる文字(比較用) // @default 1
uniform float uScrambleRate;  // 入れ替えの速さ(回/秒)(18) // @default 18
uniform float uResolveAmt;  // 確定の速さ(1.0) // @default 1.0
uniform vec3 uLightDir; // @default -0.4,0.75,0.5
uniform vec3 uLightColor; // @default 1,1,1
uniform vec3 uSkyColor; // @default 0.2,0.25,0.3
uniform vec3 uGroundColor; // @default 0.02,0.02,0.02
uniform vec3 uFogColor; // @default 0.01,0.01,0.012
uniform float uFogNear; // @default 9
uniform float uFogFar; // @default 30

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


vec3 shade(vec2 uv, float ph, float on, float scrambleRate, float resolveAmt) {
  vec2 p = uv;
  vec3 col = mix(vec3(0.05, 0.07, 0.10), vec3(0.10, 0.14, 0.20), p.y);
  // 看板
  float board = smoothstep(0.06, 0.07, p.x) * (1.0 - smoothstep(0.93, 0.94, p.x))
    * smoothstep(0.30, 0.31, p.y) * (1.0 - smoothstep(0.70, 0.71, p.y));
  col = mix(col, vec3(0.07, 0.09, 0.12), board);
  float frameLine = board * (1.0 - smoothstep(0.085, 0.095, p.x) * (1.0 - smoothstep(0.905, 0.915, p.x))
    * smoothstep(0.325, 0.335, p.y) * (1.0 - smoothstep(0.665, 0.675, p.y)));
  col += vec3(0.15, 0.55, 0.55) * frameLine * 0.8;
  // 文字セル 12 個: 確定前は記号の棒、確定後は整った棒の組み合わせ
  float progress = clamp((ph - 0.06) / (0.52 / resolveAmt), 0.0, 1.0);
  float frame = floor(ph * scrambleRate * 6.0);
  float fi = 0.0;
  for (int i = 0; i < 12; i++) {
    fi += 1.0;
    float cx = 0.115 + (fi - 1.0) * 0.066;
    float resolved = (progress * 12.0 >= fi) ? 1.0 : 0.0;
    resolved = mix(1.0, resolved, on);
    float cellX = (p.x - cx) / 0.052;
    float cellY = (p.y - 0.40) / 0.20;
    float inCell = smoothstep(0.0, 0.06, cellX) * (1.0 - smoothstep(0.94, 1.0, cellX))
      * smoothstep(0.0, 0.04, cellY) * (1.0 - smoothstep(0.96, 1.0, cellY));
    float rnd = hash21(vec2(fi * 13.0, frame));
    float bars = 0.0;
    float fj = 0.0;
    for (int j = 0; j < 4; j++) {
      fj += 1.0;
      float barOn = hash21(vec2(fi * 7.0 + fj * 31.0, frame + fj)) > 0.45 ? 1.0 : 0.0;
      float settled = hash21(vec2(fi * 7.0 + fj * 31.0, 5.0)) > 0.35 ? 1.0 : 0.0;
      float useBar = mix(barOn, settled, resolved);
      float barY = 0.14 + fj * 0.20;
      bars += useBar * exp(-abs(cellY - barY) * 22.0)
        * smoothstep(0.08, 0.16, cellX) * (1.0 - smoothstep(0.84, 0.92, cellX));
    }
    float stem = exp(-abs(cellX - 0.5) * 18.0) * resolved;
    float glyph = clamp(bars + stem * 0.7, 0.0, 1.0) * inCell;
    vec3 glyphCol = mix(vec3(0.35, 0.85, 0.85), vec3(0.95, 0.98, 1.0), resolved);
    float fade = smoothstep(0.0, 0.06, ph) * (1.0 - smoothstep(0.90, 1.0, ph));
    col += glyphCol * glyph * fade * 1.25;
  }
  return col;
}

void main() {
  float ph = frc(uTime / uLoop);
  vec3 col = shade(vUv, ph, uOn, uScrambleRate, uResolveAmt);
  float fog = clamp((vDepth - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.35);
  gl_FragColor = vec4(col, 1.0);
}
