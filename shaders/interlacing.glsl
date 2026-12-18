// インターレース
// テレビ画面の板に夕景と走る車を描き、行番号の偶奇とフィールド(偶数行/奇数行の切り替え)で
// 明るさを変える。動く車はフィールドごとに位置をずらしてコーミングを出す。
// uOn = 0 ではプログレッシブ(全行を一度に描く)。フィールド回数は整数なのでループが一致する。
// Three.js の ShaderMaterial 用。position・uv と行列は Three.js が渡す。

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
uniform float uLoop;         // ループ秒数(4)
uniform float uOn;           // 1 = インターレース / 0 = プログレッシブ(比較用)
uniform float uScanLines;    // 走査線の本数(160)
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

float box(vec2 p, vec2 b) {
  vec2 d = abs(p) - b;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}

// 画面の中の絵。carShift はフィールドごとの車のずれ(コーミング用)
vec3 scene(vec2 uv, float phase, float carShift) {
  // 夕空のグラデーションと太陽
  vec3 col = mix(vec3(0.98, 0.55, 0.30), vec3(0.25, 0.20, 0.55), smoothstep(0.35, 1.0, uv.y));
  float sun = 1.0 - smoothstep(0.10, 0.115, length((uv - vec2(0.72, 0.58)) * vec2(1.33, 1.0)));
  col = mix(col, vec3(1.0, 0.85, 0.45), sun);
  // 山並み(三角形の重なり)
  float ridge = 0.42 - abs(fract(uv.x * 2.0) - 0.5) * 0.35;
  col = mix(col, vec3(0.16, 0.14, 0.30), smoothstep(ridge, ridge - 0.01, uv.y));
  float ridge2 = 0.30 - abs(fract(uv.x * 3.0 + 0.4) - 0.5) * 0.22;
  col = mix(col, vec3(0.10, 0.12, 0.20), smoothstep(ridge2, ridge2 - 0.01, uv.y));
  // 地面と道路
  col = mix(col, vec3(0.13, 0.16, 0.12), smoothstep(0.22, 0.21, uv.y));
  col = mix(col, vec3(0.08, 0.08, 0.10), smoothstep(0.16, 0.15, uv.y) * smoothstep(0.02, 0.03, uv.y));
  // 道路の白線(流れる)
  float dash = step(0.5, fract(uv.x * 8.0 - phase * 2.0)) * smoothstep(0.012, 0.0, abs(uv.y - 0.09));
  col = mix(col, vec3(0.9), dash);
  // 車: 左右に往復する。フィールドで位置がずれる
  float carX = 0.5 + sin(phase * 2.0) * 0.34 + carShift;
  vec2 cp = uv - vec2(carX, 0.175);
  float body = box(cp * vec2(1.33, 1.0), vec2(0.165, 0.055));
  float cabin = box((cp - vec2(-0.015, 0.085)) * vec2(1.33, 1.0), vec2(0.09, 0.045));
  float car = min(body, cabin);
  col = mix(col, vec3(0.85, 0.20, 0.16), smoothstep(0.004, 0.0, car));
  float wheel = min(length((cp - vec2(-0.105, -0.062)) * vec2(1.33, 1.0)),
                    length((cp - vec2(0.105, -0.062)) * vec2(1.33, 1.0)));
  col = mix(col, vec3(0.05), smoothstep(0.042, 0.036, wheel));
  return col;
}

void main() {
  float phase = uTime / uLoop * TAU;
  // フィールド: 1 ループで 120 回(30 回/s)切り替わる
  float field = mod(floor(fract(uTime / uLoop) * uLoop * 30.0), 2.0);
  float line = floor(vUv.y * uScanLines);
  float parity = mod(line, 2.0);
  // 今のフィールドと合う行は明るく、合わない行は暗く
  float bright = mix(1.0, parity == field ? 1.0 : 0.55, uOn);
  // コーミング: 暗い行の車は前のフィールドの位置で描く
  float carShift = uOn * (parity == field ? 0.0 : 0.045 * cos(phase * 2.0));
  vec3 col = scene(vUv, phase, carShift) * bright;
  // 画面の縁の丸みと反射
  vec2 d = abs(vUv - 0.5);
  col *= 1.0 - smoothstep(0.42, 0.5, max(d.x * 0.75, d.y)) * 0.6;
  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
