// 角丸UI(SDF)(画面効果)
// 角丸長方形の符号付き距離でパネルの形を切り取る。内側が負、外側が正で、
// 境目のぼかし・縁の線・影は全部この距離から作る。絵は表示色(sRGB の値)。
//== common ==
uniform float uTime;
uniform float uOn;
uniform float uAmount;
float roundedBox(vec2 p, vec2 halfSize, float radius) {
  vec2 q = abs(p) - halfSize + radius;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
}
//== vertex ==
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
//== fragment ==
uniform sampler2D uMap;
uniform float uRadius;   // 角の半径(短辺比)
varying vec2 vUv;

void main() {
  vec2 p = (vUv - 0.5) * vec2(1.45, 1.0);       // パネルの縦横比で補正
  float radius = mix(0.0, uRadius, uOn) * (0.85 + 0.15 * sin(uTime / 8.0 * 6.28318530718));
  float d = roundedBox(p, vec2(0.70, 0.48), max(radius, 0.001));
  float aa = 0.004;
  float mask = 1.0 - smoothstep(-aa, aa, d);
  if (mask < 0.01 && d > 0.09) discard;
  vec3 ui = texture2D(uMap, clamp((p / vec2(1.40, 0.96)) + 0.5, 0.001, 0.999)).rgb;
  // 縁の線(SDF が 0 の近くの帯)
  float border = (1.0 - smoothstep(0.0, 0.008, abs(d + 0.004))) * uOn;
  ui = mix(ui, vec3(0.45, 0.75, 0.95), border * 0.85);
  // 影: SDF をぼかして下へずらす
  float shadow = (1.0 - smoothstep(0.0, 0.09, roundedBox(p - vec2(0.0, -0.035), vec2(0.70, 0.48), max(radius, 0.001)))) * 0.45 * uOn;
  vec3 col = mix(vec3(0.02, 0.02, 0.04), ui, mask);
  float alpha = max(mask, shadow) * clamp(uAmount, 0.0, 1.0);
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(2.2)), alpha);
}
