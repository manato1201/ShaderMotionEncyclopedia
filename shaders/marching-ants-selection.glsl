// 選択範囲の破線(マーチングアンツ)(画面効果)
// 長方形 SDF が 0 の帯を破線にし、枠に沿った座標の位相を時刻でずらして流す。
// 白と黒を交互にするので、明るい絵でも暗い絵でも枠が読める。絵は表示色。
//== common ==
uniform float uTime;
uniform float uOn;
uniform float uAmount;
float rectDist(vec2 p, vec2 halfSize) {
  vec2 q = abs(p) - halfSize;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
}
//== vertex ==
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
//== fragment ==
uniform sampler2D uMap;
uniform float uDash;   // 破線の細かさ
varying vec2 vUv;

void main() {
  vec3 col = texture2D(uMap, vUv).rgb;
  if (uOn > 0.5) {
    vec2 center = vec2(0.52, 0.54);
    vec2 halfSize = vec2(0.30, 0.27) * (1.0 + 0.05 * sin(uTime / 6.0 * 6.28318530718));
    vec2 p = (vUv - center) * vec2(1.6, 1.0);
    vec2 hs = halfSize * vec2(1.6, 1.0);
    float d = rectDist(p, hs);
    // 枠の外を暗く落とす
    col *= mix(1.0, 0.62, smoothstep(0.0, 0.01, d) * uAmount);
    // 枠に沿った座標: 辺ごとに進む向きをそろえる
    vec2 ap = abs(p);
    float along = ap.x / max(hs.x, 0.001) > ap.y / max(hs.y, 0.001)
      ? (p.y > 0.0 ? p.x : -p.x) + hs.x
      : (p.x > 0.0 ? -p.y : p.y) + hs.y + hs.x * 2.0;
    float phase = fract(along * uDash - uTime / 6.0 * 4.0);
    float dash = step(0.5, phase);
    float band = 1.0 - smoothstep(0.004, 0.008, abs(d));
    col = mix(col, vec3(dash), band);
    // 取っ手: 四隅と辺の中央の小さな四角
    float handle = 0.0;
    for (int i = 0; i < 8; i++) {
      float fi = float(i);
      vec2 hp = vec2(mod(fi, 3.0) - 1.0, floor(fi / 3.0) - 1.0);
      if (i == 4) hp = vec2(1.0, 0.0);
      if (i > 4) hp = vec2(mod(fi, 3.0) - 1.0, 1.0);
      vec2 hpos = hp * hs;
      vec2 hd = abs(p - hpos);
      handle = max(handle, step(max(hd.x, hd.y), 0.016));
    }
    col = mix(col, vec3(0.08), handle);
    float handleIn = 0.0;
    for (int i = 0; i < 8; i++) {
      float fi = float(i);
      vec2 hp = vec2(mod(fi, 3.0) - 1.0, floor(fi / 3.0) - 1.0);
      if (i == 4) hp = vec2(1.0, 0.0);
      if (i > 4) hp = vec2(mod(fi, 3.0) - 1.0, 1.0);
      vec2 hd = abs(p - hp * hs);
      handleIn = max(handleIn, step(max(hd.x, hd.y), 0.010));
    }
    col = mix(col, vec3(1.0), handleIn);
  }
  gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(2.2)), 1.0);
}
