// ソナースキャン(画面効果)
// 円形の探知画面。掃引の扇が回り、扇が通ってからの角度差を「年齢」として
// exp で減衰する残光で地形と目標を光らせる。絵は表示色(sRGB の値)。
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
uniform float uSweep;   // 掃引の速さ(周/ループ)
varying vec2 vUv;

void main() {
  vec2 p = vUv - 0.5;
  float r = length(p) * 2.0;                    // 0..1(画面の縁)
  vec3 terrain = texture2D(uMap, vUv).rgb;
  float lum = dot(terrain, vec3(0.2126, 0.7152, 0.0722));
  vec3 col = vec3(0.01, 0.05, 0.04) + vec3(0.05, 0.35, 0.22) * lum * 0.35;
  if (uOn > 0.5) {
    float ang = atan(p.y, p.x) / 6.28318530718 + 0.5;
    float sweep = fract(uTime / 8.0 * uSweep);
    float age = fract(sweep - ang);            // 掃引が通ってからの割合
    float afterglow = exp(-age * 3.2);
    // 地形の残光
    col += vec3(0.15, 0.95, 0.55) * lum * afterglow * 0.85 * uAmount;
    // 目標: 決まった 4 点。掃引が通った直後だけ強く光る
    for (int i = 0; i < 4; i++) {
      float fi = float(i);
      vec2 tp = vec2(hash11(fi + 3.0), hash11(fi + 41.0)) - 0.5;
      tp *= 0.72;
      float d = length(p - tp);
      float tang = atan(tp.y, tp.x) / 6.28318530718 + 0.5;
      float tage = fract(sweep - tang);
      float blip = exp(-pow(d / 0.018, 2.0)) + exp(-pow(d / 0.05, 2.0)) * 0.35;
      col += vec3(0.6, 1.0, 0.75) * blip * exp(-tage * 2.6) * 1.6 * uAmount;
    }
    // 掃引の扇と先端の明るい線
    float fan = exp(-age * 14.0);
    col += vec3(0.2, 0.9, 0.5) * fan * 0.35;
    float tip = 1.0 - smoothstep(0.0, 0.006, age);
    col += vec3(0.7, 1.0, 0.8) * tip * 0.8;
  }
  // 距離の輪と方位の目盛り、画面の縁
  float rings = 1.0 - smoothstep(0.0, 0.012, abs(fract(r * 5.0) - 0.5) / 5.0);
  float ang2 = atan(p.y, p.x);
  float ticks = (1.0 - smoothstep(0.0, 0.02, abs(sin(ang2 * 12.0)) * r))
              * smoothstep(0.86, 0.9, r) * (1.0 - smoothstep(0.96, 1.0, r));
  col += vec3(0.1, 0.55, 0.35) * (rings * 0.35 + ticks * 0.7);
  col *= 1.0 - smoothstep(0.98, 1.0, r);
  col += vec3(0.05, 0.4, 0.28) * (1.0 - smoothstep(0.0, 0.015, abs(r - 0.99)));
  gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(2.2)), 1.0);
}
