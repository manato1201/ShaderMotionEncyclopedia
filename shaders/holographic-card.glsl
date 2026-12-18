// キラカード(ホログラム箔)
// カードの絵の上に、見る角度で色相が回る虹色の箔ときらめきの粒を重ねる。
// 色相は N·V と uv の斜め方向の和で決まるので、カードを傾けると虹の帯が流れる。
// 絵は表示色(sRGB の値)。
//== common ==
uniform float uTime;
uniform float uOn;
uniform float uAmount;
float hash21(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
vec3 rainbow(float h) {
  return 0.5 + 0.5 * cos(6.28318530718 * (h + vec3(0.0, 0.33, 0.67)));
}
//== vertex ==
varying vec2 vUv;
varying vec3 vPosW;
varying vec3 vNormalW;
varying float vDepth;
void main() {
  vUv = uv;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}
//== fragment ==
uniform sampler2D uMap;
uniform float uSparkle;   // きらめきの強さ
varying vec2 vUv;
varying vec3 vPosW;
varying vec3 vNormalW;
varying float vDepth;

void main() {
  vec3 art = texture2D(uMap, vUv).rgb;
  vec3 col = art;
  if (uOn > 0.5) {
    vec3 N = normalize(vNormalW);
    vec3 V = normalize(cameraPosition - vPosW);
    float ndv = clamp(dot(N, V), 0.0, 1.0);
    // 箔のマスク: 絵の明るい所と枠の近くに強く掛ける
    float lum = dot(art, vec3(0.2126, 0.7152, 0.0722));
    vec2 edge = min(vUv, 1.0 - vUv);
    float frame = 1.0 - smoothstep(0.015, 0.05, min(edge.x, edge.y));
    float mask = clamp(0.25 + lum * 0.75 + frame * 0.6, 0.0, 1.0);
    // 虹の帯: 角度と斜め位置で色相が回る
    float hue = (1.0 - ndv) * 1.6 + (vUv.x * 0.7 + vUv.y * 0.9) * 1.4 + uTime / 8.0 * 0.35;
    vec3 foil = rainbow(hue);
    float band = 0.55 + 0.45 * sin(6.28318530718 * ((vUv.x + vUv.y) * 1.5 - (1.0 - ndv) * 2.2));
    col = mix(col, foil, mask * band * 0.42 * uAmount);
    col += foil * mask * pow(1.0 - ndv, 2.0) * 0.35 * uAmount;
    // きらめき: uv の細かいセルが角度で瞬く
    vec2 cell = floor(vUv * vec2(220.0, 308.0));
    float h = hash21(cell);
    float twinkle = pow(max(0.0, sin(6.28318530718 * (h + (1.0 - ndv) * 1.8 + uTime / 8.0))), 24.0);
    col += vec3(1.0, 0.98, 0.92) * twinkle * mask * uSparkle;
  }
  gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(2.2)), 1.0);
}
