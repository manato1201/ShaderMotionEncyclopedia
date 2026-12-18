// 珊瑚・脳皺の成長模様(微分成長)(GLSL)
// 輪の長さが伸びるにつれて折れ畳みが深くなり、点は弧長で再配分されて
// 最小間隔を保つ。近傍反発の完全なシミュレーションではなく、その芯の近似。
// uOn = 1 が技法側、0 が比較側(単純な輪のまま)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
// @harness geometry=sphere radius=0.09 instances=72
//== vertex ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 6
uniform float uOn; // @default 1
uniform float uFolds; // @default 7  折れ畳みの山の数
uniform float uCount; // @default 72
varying vec3 vCol;
varying float vShade;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  float i = float(gl_InstanceID);
  float u = i / max(uCount - 1.0, 1.0);
  float ph = fract(uTime / uLoop);
  float g = uOn > 0.5 ? (1.0 - abs(1.0 - 2.0 * ph)) : 0.0;
  float total = 0.0;
  vec3 prev = vec3(1.15 * (1.0 + g * 0.38 * sin(1.3)), 0.95, 0.0);
  for (int k = 1; k <= 96; k++) {
    float ss = float(k) / 96.0;
    float ang = ss * TAU;
    float r = 1.15 * (1.0 + g * 0.38 * sin(ang * uFolds + 1.3) + g * 0.18 * sin(ang * 13.0));
    vec3 pp = vec3(cos(ang) * r, 0.95 + sin(ang) * r * 0.72, sin(ang * 5.0) * 0.22 * g);
    total += distance(pp, prev);
    prev = pp;
  }
  float target = u * total;
  float cum = 0.0;
  float found = 0.0;
  vec3 center = prev;
  prev = vec3(1.15 * (1.0 + g * 0.38 * sin(1.3)), 0.95, 0.0);
  for (int k = 1; k <= 96; k++) {
    float ss = float(k) / 96.0;
    float ang = ss * TAU;
    float r = 1.15 * (1.0 + g * 0.38 * sin(ang * uFolds + 1.3) + g * 0.18 * sin(ang * 13.0));
    vec3 pp = vec3(cos(ang) * r, 0.95 + sin(ang) * r * 0.72, sin(ang * 5.0) * 0.22 * g);
    float seg = distance(pp, prev);
    if (found < 0.5 && cum + seg >= target) {
      center = mix(prev, pp, (target - cum) / max(seg, 0.00001));
      found = 1.0;
    }
    cum += seg;
    prev = pp;
  }
  float shade = 0.35 + 0.65 * g;
  float pscale = 1.15;
  vec3 col = mix(vec3(0.85, 0.38, 0.30), vec3(0.98, 0.72, 0.45), u);
  vCol = col;
  vShade = shade;
  vNormalW = normal;
  gl_Position = projectionMatrix * viewMatrix * vec4(center + position * pscale * 1.35, 1.0);
}

//== fragment ==
varying vec3 vCol;
varying float vShade;
varying vec3 vNormalW;
void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  gl_FragColor = vec4(vCol * (0.35 + 0.75 * ndl) * (0.55 + 0.45 * vShade), 1.0);
}
