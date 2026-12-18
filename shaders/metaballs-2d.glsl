// 2Dメタボール(画面効果)
// 円の場 r^2/d^2 を足し合わせ、合計がしきい値を超えた所を物体として描く。
// 近づくと橋が架かって融合し、離れるとちぎれる。off は場を使わないただの円。
//== common ==
uniform float uTime;
uniform float uOn;
uniform float uAmount;
vec2 ballPos(float i, float t) {
  float a = i * 2.399963;   // 黄金角でばらす
  return vec2(0.5 + 0.30 * sin(t * 0.6283185 * (1.0 + mod(i, 2.0)) + a),
              0.5 + 0.26 * cos(t * 0.6283185 * (2.0 - mod(i, 2.0)) + a * 1.7));
}
float ballRadius(float i) { return 0.10 + 0.035 * sin(i * 2.7); }
vec3 ballColor(float i) {
  if (i < 0.5) return vec3(0.95, 0.35, 0.30);
  if (i < 1.5) return vec3(0.98, 0.65, 0.20);
  if (i < 2.5) return vec3(0.35, 0.80, 0.45);
  if (i < 3.5) return vec3(0.20, 0.65, 0.95);
  if (i < 4.5) return vec3(0.55, 0.40, 0.95);
  return vec3(0.95, 0.45, 0.75);
}
float fieldAt(vec2 p, float t) {
  float f = 0.0;
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    vec2 d = (p - ballPos(fi, t)) * vec2(1.45, 1.0);
    float r = ballRadius(fi);
    f += r * r / max(dot(d, d), 0.0004);
  }
  return f;
}
//== vertex ==
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
//== fragment ==
uniform float uThreshold;   // しきい値
varying vec2 vUv;

void main() {
  float t = uTime;
  // 背景: 深い水のグラデーションと泡
  vec3 col = mix(vec3(0.03, 0.10, 0.20), vec3(0.05, 0.22, 0.34), vUv.y);
  col += vec3(0.10, 0.25, 0.35) * pow(max(0.0, 1.0 - length(vUv - vec2(0.3, 0.85)) * 1.6), 2.0);
  // 泡: セルごとの円がゆっくり上がる
  vec2 bUv = vec2(vUv.x * 14.0, vUv.y * 9.0 - uTime * 0.1);
  vec2 bCell = floor(bUv);
  float bh = fract(sin(dot(bCell, vec2(127.1, 311.7))) * 43758.5453);
  vec2 bPos = fract(bUv) - 0.5 - (vec2(bh, fract(bh * 7.0)) - 0.5) * 0.5;
  float bubble = (1.0 - smoothstep(0.10, 0.16, length(bPos))) * step(0.72, bh);
  col += vec3(0.55, 0.80, 0.90) * bubble * 0.35;
  if (uOn < 0.5) {
    // off: 場を使わない、ただの円
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      vec2 d = (vUv - ballPos(fi, t)) * vec2(1.45, 1.0);
      float r = ballRadius(fi) * 1.35;
      float m = 1.0 - smoothstep(r - 0.004, r + 0.004, length(d));
      vec3 shade = ballColor(fi) * (0.75 + 0.45 * clamp(1.0 - length(d) / max(r, 0.001), 0.0, 1.0));
      col = mix(col, shade, m);
    }
    gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(2.2)), 1.0);
    return;
  }
  float f = fieldAt(vUv, t);
  float edge = 0.06;
  float mask = smoothstep(uThreshold - edge, uThreshold + edge, f);
  // 色は各球の寄与で重み付け
  vec3 mixCol = vec3(0.0);
  float wSum = 0.0;
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    vec2 d = (vUv - ballPos(fi, t)) * vec2(1.45, 1.0);
    float r = ballRadius(fi);
    float w = r * r / max(dot(d, d), 0.0004);
    mixCol += ballColor(fi) * w;
    wSum += w;
  }
  mixCol /= max(wSum, 0.001);
  // 場の勾配から光沢(左上からの光)
  float e = 0.006;
  vec2 grad = vec2(fieldAt(vUv + vec2(e, 0.0), t) - fieldAt(vUv - vec2(e, 0.0), t),
                   fieldAt(vUv + vec2(0.0, e), t) - fieldAt(vUv - vec2(0.0, e), t));
  vec3 nrm = normalize(vec3(-grad * 0.55, 1.0));
  float spec = pow(max(dot(nrm, normalize(vec3(-0.45, 0.55, 0.75))), 0.0), 36.0);
  float rim = smoothstep(uThreshold + edge, uThreshold - edge, f) * mask;
  vec3 body = mixCol * (0.88 + 0.30 * clamp(f - uThreshold, 0.0, 1.2));
  body += vec3(1.0) * spec * 0.45 * uAmount + mixCol * rim * 0.25;
  col = mix(col, body, mask);
  gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(2.2)), 1.0);
}
