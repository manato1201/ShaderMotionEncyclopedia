// セカンダリアクションを頂点シェーダーで再現する(GLSL)
// インスタンス 12 個: 頭・腰・両手・ポニーテール 5 節・マフラー 2 節(先端側)。
// 節ごとに位相を遅らせることで、根元から先へ波が伝わる揺れになる。
// @harness geometry=sphere radius=0.08 instances=12

//== vertex ==
uniform float uTime;   // 秒
uniform float uLoop;   // @default 4
varying vec3 vNormal;
varying float vKind;
const float TAU = 6.28318530718;
void main() {
  float phase = mod(uTime, uLoop) / uLoop * TAU;
  float a = phase * 2.0;
  float jump = 0.42 * (0.5 - 0.5 * cos(a));
  vec3 head = vec3(0.0, 1.62 + jump, 0.0);
  vec3 pts[12];
  pts[0] = head;
  pts[1] = vec3(0.0, 0.92 + jump, 0.0);
  float raise = 0.5 - 0.5 * cos(a);
  pts[2] = vec3(0.25, 1.15 + jump + raise * 0.75, 0.34);
  pts[3] = vec3(0.25, 1.15 + jump + raise * 0.75, -0.34);
  vec3 p = head + vec3(-0.10, 0.10, 0.0);
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float swing = sin(a - 0.55 * (fi + 1.0)) * (0.16 + 0.10 * fi);
    float ang = -0.55 + swing - jump * 0.35;
    p += vec3(-cos(ang) * 0.13, sin(ang) * 0.13 - 0.13 * 0.55, 0.0);
    pts[4 + i] = p;
  }
  p = vec3(-0.06, 1.46 + jump, 0.10);
  for (int i = 0; i < 4; i++) {
    float fi = float(i + 2);
    float swing = sin(a - 0.75 * (fi + 1.0) + 0.6) * (0.22 + 0.13 * fi);
    p += vec3(-cos(swing) * 0.15, sin(swing) * 0.15 - 0.15 * 0.30, 0.012);
    if (i >= 1) pts[8 + i] = p;
  }
  int idx = int(gl_InstanceID);
  vKind = float(idx) / 11.0;
  vNormal = normal;
  gl_Position = projectionMatrix * viewMatrix * vec4(pts[idx] + position, 1.0);
}

//== fragment ==
varying vec3 vNormal;
varying float vKind;
void main() {
  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float ndl = max(dot(normalize(vNormal), L), 0.0);
  vec3 base = mix(vec3(0.95, 0.75, 0.55), vec3(0.85, 0.25, 0.30), vKind);
  gl_FragColor = vec4(base * (0.25 + 0.85 * ndl), 1.0);
}
