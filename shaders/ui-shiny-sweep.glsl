// UIキラッと光る(シャインスイープ)(画面効果)
// 斜めの光の帯が周期的に横切り、帯の中だけ明るく光って星が瞬く。
// 周期の後半は休ませるので、常時光り続けない。絵は表示色(sRGB の値)。
//== common ==
uniform float uTime;
uniform float uOn;
uniform float uAmount;
float hash21(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
//== vertex ==
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
//== fragment ==
uniform sampler2D uMap;
uniform float uSpeed;   // 帯の速さ
varying vec2 vUv;

void main() {
  vec4 banner = texture2D(uMap, vUv);
  vec3 col = banner.rgb;
  float alpha = banner.a;
  if (uOn > 0.5) {
    float cycle = fract(uTime / 6.0 * uSpeed);
    float center = mix(-0.35, 1.55, clamp(cycle / 0.45, 0.0, 1.0));  // 前半だけ流れる
    float diag = vUv.x + vUv.y * 0.35;
    float band = exp(-pow((diag - center) / 0.11, 2.0));
    float core = exp(-pow((diag - center) / 0.035, 2.0));
    col += (vec3(1.0, 0.97, 0.88) * band * 0.30 + vec3(1.0) * core * 0.28) * uAmount;
    // 星の瞬き: 帯の中だけで強く
    vec2 cell = floor(vUv * vec2(90.0, 60.0));
    float h = hash21(cell);
    vec2 q = fract(vUv * vec2(90.0, 60.0)) - 0.5;
    float star = pow(max(0.0, 1.0 - length(q) * 2.6), 3.0)
               * step(0.93, h) * band;
    col += vec3(1.0, 0.95, 0.75) * star * 1.4 * uAmount;
  }
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(2.2)), alpha);
}
