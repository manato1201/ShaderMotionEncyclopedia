// トゥーン水(水面のシェーダー)
// 水面の色を深さの目安で段階に分け、岩や杭の周りに距離の帯で泡の輪を描く。
// 波の明るさも段階に刻む。off は滑らかなグラデーションの水面。
//== common ==
uniform float uTime;
uniform float uOn;
uniform float uAmount;
float hash21(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}
//== vertex ==
varying vec2 vUv;
varying vec3 vPosW;
void main() {
  vUv = uv;
  vec3 p = position;
  // 小さな波の上下(板は水平に置くので法線方向は y)
  p.y += sin(p.x * 2.1 + uTime * 1.5707963) * 0.018 + cos(p.z * 2.7 + uTime * 0.7853982) * 0.015;
  vec4 world = modelMatrix * vec4(p, 1.0);
  vPosW = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
//== fragment ==
uniform float uSteps;   // 色の段階数
varying vec2 vUv;
varying vec3 vPosW;

void main() {
  vec2 p = vPosW.xz;
  // 深さの目安: 岸(手前と左右)で浅く、奥と中央で深い
  float depth = clamp(0.25 + vUv.y * 0.75 - abs(vUv.x - 0.5) * 0.35, 0.0, 1.0);
  // 波の明るさ: 3 方向の正弦とノイズ
  float wave = sin(p.x * 3.1 + uTime * 1.5707963) * 0.4
             + sin(p.y * 4.3 - uTime * 1.5707963) * 0.35
             + noise2(p * 2.4 + vec2(cos(uTime * 0.7853982), sin(uTime * 0.7853982)) * 0.45) * 0.6;
  vec3 shallow = vec3(0.45, 0.85, 0.85);
  vec3 mid = vec3(0.12, 0.62, 0.78);
  vec3 deep = vec3(0.03, 0.32, 0.62);
  vec3 col = mix(shallow, mid, smoothstep(0.15, 0.55, depth));
  col = mix(col, deep, smoothstep(0.55, 0.95, depth));
  col += vec3(0.10, 0.14, 0.14) * wave;
  if (uOn > 0.5) {
    // 色を段階に量子化する
    float steps = max(uSteps, 2.0);
    float q = floor(clamp(depth + wave * 0.16, 0.0, 0.999) * steps) / (steps - 1.0);
    col = mix(shallow, mid, smoothstep(0.1, 0.55, q));
    col = mix(col, deep, smoothstep(0.55, 0.95, q));
    // きらめきの帯
    float sparkle = step(0.86, noise2(p * 6.0 + vec2(cos(uTime * 0.7853982), sin(uTime * 0.7853982)) * 1.2));
    col += vec3(0.5, 0.65, 0.65) * sparkle * 0.35;
    // 岩と杭の周りの泡の輪(距離の帯が広がって薄くなる)
    vec2 rocks[5];
    rocks[0] = vec2(-1.55, -0.75);
    rocks[1] = vec2(1.35, -1.15);
    rocks[2] = vec2(0.35, -1.85);
    rocks[3] = vec2(-0.85, 0.55);
    rocks[4] = vec2(1.75, 0.35);
    float foam = 0.0;
    for (int i = 0; i < 5; i++) {
      float d = length(p - rocks[i]);
      float ringR = 0.42 + fract(uTime / 8.0 * 2.0 + float(i) * 0.37) * 0.55;
      float ring = exp(-pow((d - ringR) / 0.07, 2.0))
                 * (1.0 - fract(uTime / 8.0 * 2.0 + float(i) * 0.37));
      float edge = exp(-pow((d - 0.40) / 0.06, 2.0));
      foam = max(foam, max(ring * 0.8, edge));
    }
    // 岸際の泡
    float shore = smoothstep(0.10, 0.02, vUv.y + noise2(p * 3.0) * 0.05);
    foam = max(foam, shore * (0.55 + 0.45 * sin(uTime * 1.5707963 + p.x * 2.0)));
    col = mix(col, vec3(0.97, 0.99, 1.0), clamp(foam, 0.0, 1.0) * 0.9 * uAmount);
  }
  gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(2.2)), 1.0);
}
