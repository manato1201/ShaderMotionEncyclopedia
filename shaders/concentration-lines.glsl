// 集中線(画面効果)
// 中心へ向かう放射状の線。角度を細かい区画に割り、区画番号のハッシュで線の有無・
// 内側の端・太さを決めるので、等間隔の放射線にならずマンガの効果線らしくばらつく。
// 中心付近は空けて主役を見せ、線は時刻で内側へ流れる。絵は表示色(sRGB の値)。
//== common ==
uniform float uTime;
uniform float uOn;
uniform float uAmount;
float hash11(float n) { return fract(sin(n * 127.1 + 311.7) * 43758.5453); }
//== vertex ==
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
//== fragment ==
uniform sampler2D uMap;
uniform float uDensity;   // 角度の区画数
varying vec2 vUv;

void main() {
  vec3 col = texture2D(uMap, vUv).rgb;
  if (uOn > 0.5) {
    vec2 p = (vUv - vec2(0.5, 0.52)) * vec2(1.6, 1.0);   // 板の縦横比で円を丸く
    float r = length(p);
    float ang = atan(p.y, p.x) / 6.28318530718 + 0.5;     // 0..1
    float sector = floor(ang * uDensity);
    float fracA = fract(ang * uDensity) - 0.5;
    float h1 = hash11(sector);
    float h2 = hash11(sector + 57.0);
    float h3 = hash11(sector + 131.0);
    // 流れ: 内端が周期的に中心へ寄る(区画ごとに位相をずらす)
    float flow = fract(uTime / 6.0 * 3.0 + h2);
    float inner = mix(0.34, 0.15, flow) + h1 * 0.10;
    float outer = 0.95 + h3 * 0.25;
    float width = (0.10 + h3 * 0.22) * uAmount;           // 区画内の線の太さ(割合)
    float line = (1.0 - smoothstep(width, width + 0.06, abs(fracA)))
               * smoothstep(inner, inner + 0.03, r)
               * (1.0 - smoothstep(outer - 0.05, outer, r))
               * step(0.18, h1);                          // 約 2 割の区画は欠ける
    // 線は濃い藍。明るい空でも暗い山でも読めるよう、わずかに白い縁を付ける
    float edge = (1.0 - smoothstep(width + 0.05, width + 0.11, abs(fracA)))
               * smoothstep(inner, inner + 0.03, r) * step(0.18, h1);
    col = mix(col, vec3(0.96, 0.97, 1.0), clamp(edge - line, 0.0, 1.0) * 0.55);
    col = mix(col, vec3(0.03, 0.03, 0.07), clamp(line, 0.0, 1.0) * 0.92);
  }
  gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(2.2)), 1.0);
}
