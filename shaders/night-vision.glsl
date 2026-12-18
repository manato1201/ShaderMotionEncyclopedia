// 暗視(ナイトビジョン)(画面効果)
// 暗い絵の明るさを増幅して緑一色にし、管の円形視野・周辺減光・粒ノイズ・
// 明るい所のにじみを足す。絵は表示色(sRGB の値)。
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
uniform float uGain;   // 増幅
varying vec2 vUv;

void main() {
  vec3 col = texture2D(uMap, vUv).rgb;
  if (uOn > 0.5) {
    float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
    float amp = 1.0 - exp(-lum * uGain * uAmount);        // 暗部を持ち上げ明部を飛ばす
    float halo = dot(texture2D(uMap, vUv, 4.0).rgb, vec3(0.2126, 0.7152, 0.0722));
    amp += pow(halo, 2.0) * 0.55;                          // 明るい所のにじみ
    // 粒ノイズ: コマ番号で決まるので同じ時刻は同じ絵
    float frame = floor(uTime * 24.0);
    float grain = hash21(floor(vUv * vec2(720.0, 450.0)) + frame * 17.0) - 0.5;
    amp += grain * 0.11;
    vec3 green = mix(vec3(0.01, 0.05, 0.02), vec3(0.35, 1.0, 0.45), clamp(amp, 0.0, 1.0));
    green = mix(green, vec3(0.9, 1.0, 0.92), smoothstep(0.92, 1.25, amp));
    // 管の円形視野と周辺減光
    vec2 p = (vUv - 0.5) * vec2(1.6, 1.0);
    float r = length(p) * 2.0;
    green *= 1.0 - smoothstep(0.55, 1.05, r) * 0.55;
    green *= 1.0 - smoothstep(0.94, 1.0, r);
    green += vec3(0.1, 0.5, 0.2) * (1.0 - smoothstep(0.0, 0.02, abs(r - 0.97))) * 0.6;
    col = green;
  }
  gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(2.2)), 1.0);
}
