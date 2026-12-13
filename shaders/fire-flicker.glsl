// 炎のゆらぎ
// 時間で上へずらしたノイズで炎の輪郭を削り、高さで色を白→黄→橙→赤へ変える。
// 縦の板に貼る。uv.y が 0 = 根元、1 = 先端。

//== vertex ==
varying vec2 vUv;
varying float vDepth;

void main() {
  vUv = uv;
  vec4 view = viewMatrix * modelMatrix * vec4(position, 1.0);
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime;    // 秒
uniform float uRise;    // ノイズが上へ流れる速さ
uniform float uSway;    // 横揺れの強さ
uniform float uOn;      // 比較用: 0 = 静止した形(時間 0 の形)
uniform float uLoop;    // ループ秒数
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec2 vUv;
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

float flameBody(vec2 p, float t) {
  float sway = (vnoise(vec2(p.y * 3.0, t * 1.4)) - 0.5) * uSway * p.y;
  float x = abs(p.x - 0.5 + sway) * 2.0;
  float n = vnoise(vec2(p.x * 4.0, p.y * 3.0 - t * uRise));
  n = 0.65 * n + 0.35 * vnoise(vec2(p.x * 9.0, p.y * 7.0 - t * uRise * 1.7));
  return 1.0 - p.y - x * (0.55 + 0.45 * p.y) + (n - 0.5) * 0.55;
}

void main() {
  float t = uTime * uOn;                       // off は時間 0 の形で止める
  vec2 p = vUv;
  float tt = mod(t, uLoop);
  // 明るさのノイズも輪郭と同じく 1 周前と混ぜ、ループの継ぎ目で跳ばないようにする
  float n = mix(vnoise(vec2(p.x * 4.0, p.y * 3.0 - tt * uRise)),
                vnoise(vec2(p.x * 4.0, p.y * 3.0 - (tt - uLoop) * uRise)), tt / uLoop);
  // 輪郭: 高さと横距離で細くなり、ノイズで削れる。ループの頭と尻で一致するよう 1 周前と混ぜる
  float body = mix(flameBody(p, tt), flameBody(p, tt - uLoop), tt / uLoop);
  float alpha = smoothstep(0.0, 0.18, body);
  if (alpha < 0.004) discard;
  // 色: 根元の白→黄→橙→先端の赤
  vec3 col = mix(vec3(1.0, 0.95, 0.75), vec3(1.0, 0.62, 0.12), smoothstep(0.0, 0.45, p.y));
  col = mix(col, vec3(0.85, 0.22, 0.03), smoothstep(0.45, 1.0, p.y));
  col *= 1.6 + n * 1.2;                        // 1 を超える明るさで光らせる
  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, alpha);
}
