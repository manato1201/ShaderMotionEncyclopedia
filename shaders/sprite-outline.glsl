// スプライトアウトライン(画面効果)
// 透明背景のスプライトのアルファを周囲 8 方向で読み、自分の所は透明なのに
// 近所に絵がある画素を輪郭として塗る。絵は表示色(sRGB の値)。
//== common ==
uniform float uTime;
uniform float uOn;
uniform float uAmount;
//== vertex ==
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
//== fragment ==
uniform sampler2D uMap;
uniform float uWidth;   // 縁の太さ(uv 単位の目安)
varying vec2 vUv;

void main() {
  vec4 sprite = texture2D(uMap, vUv);
  vec3 col = sprite.rgb;
  float alpha = sprite.a;
  if (uOn > 0.5) {
    vec2 texel = vec2(uWidth) * vec2(1.0, 1.25);
    float nearA = 0.0;
    float farA = 0.0;
    for (int i = 0; i < 8; i++) {
      float a = float(i) / 8.0 * 6.28318530718;
      vec2 dir = vec2(cos(a), sin(a));
      nearA = max(nearA, texture2D(uMap, vUv + dir * texel).a);
      farA = max(farA, texture2D(uMap, vUv + dir * texel * 1.9).a);
    }
    float outline = clamp(nearA - alpha, 0.0, 1.0);
    float outer = clamp(farA - max(alpha, outline), 0.0, 1.0);
    float pulse = 0.5 + 0.5 * sin(uTime / 6.0 * 6.28318530718);
    vec3 edgeCol = mix(vec3(1.0, 0.98, 0.94), vec3(0.35, 0.85, 1.0), pulse);
    col = mix(vec3(0.10, 0.08, 0.22), col, alpha);
    col = mix(edgeCol, col, alpha);
    alpha = max(alpha, max(outline, outer) * clamp(uAmount, 0.0, 1.0));
    if (outer > outline && alpha < 0.99) col = mix(vec3(0.10, 0.08, 0.22), col, outline);
  }
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(2.2)), alpha);
}
