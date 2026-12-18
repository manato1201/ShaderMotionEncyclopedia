// 万華鏡(画面効果)
// 座標を角度のくさび形に折り返して鏡像を繰り返す。角度の余りを三角波にすると
// 隣のくさびが鏡像になる。絵は表示色(sRGB の値)。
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
uniform float uSegments;   // くさびの枚数
varying vec2 vUv;

void main() {
  vec2 p = vUv - 0.5;
  float r = length(p) * 2.0;
  vec3 col = texture2D(uMap, vUv).rgb;
  if (uOn > 0.5) {
    float ang = atan(p.y, p.x) + uTime / 12.0 * 6.28318530718;
    float wedge = 6.28318530718 / max(uSegments, 2.0);
    float a = mod(ang, wedge);
    a = abs(a - wedge * 0.5);                    // 三角波に折り返す=鏡像
    // 元の絵の色の塊がよく出る範囲(太陽と雲のあたり)を中心に写す
    vec2 src = vec2(0.55, 0.46) + vec2(cos(a), sin(a)) * r * 0.42 * uAmount;
    col = texture2D(uMap, clamp(src, 0.001, 0.999)).rgb;
    col *= 1.0 - smoothstep(0.75, 1.0, r) * 0.25;
  }
  col *= 1.0 - smoothstep(0.985, 1.0, r);
  col += vec3(0.85, 0.65, 0.3) * (1.0 - smoothstep(0.0, 0.012, abs(r - 0.99))) * 0.8;
  gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(2.2)), 1.0);
}
