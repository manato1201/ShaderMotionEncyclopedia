// 伸びない鎖・ロープ(距離拘束)(GLSL)
// 鎖の各節を距離拘束の反復緩和(Jakobsen法)で解き、節間距離を
// 静止長に保つ。off はたるみ量が変わるばね的な配置で間隔が伸縮する。
// uOn = 1 が技法側、0 が比較側(間隔が伸び縮みするばね)。位相 ph = fract(uTime / uLoop) でループの頭と尻が一致する。
// @harness geometry=sphere radius=0.09 instances=21
//== vertex ==
uniform float uTime; // @default 0
uniform float uLoop; // @default 4
uniform float uOn; // @default 1
uniform float uRestLength; // @default 0.23  節間の静止長
uniform float uCount; // @default 21
varying vec3 vCol;
varying float vShade;
varying vec3 vNormalW;
const float TAU = 6.28318530718;
void main() {
  float i = float(gl_InstanceID);
  float u = i / max(uCount - 1.0, 1.0);
  float ph = fract(uTime / uLoop);
  vec2 anchorA = vec2(-1.9, 1.95);
  vec2 anchorB = vec2(1.9, 1.95 + sin(ph * TAU) * 0.35);
  vec2 pts[21];
  for (int k = 0; k < 21; k++) {
    float s = float(k) / 20.0;
    pts[k] = mix(anchorA, anchorB, s) + vec2(0.0, -sin(s * 3.14159265) * 0.85);
  }
  for (int it = 0; it < 28; it++) {
    pts[0] = anchorA;
    pts[20] = anchorB;
    for (int k = 0; k < 20; k++) {
      vec2 delta = pts[k + 1] - pts[k];
      float dist = max(length(delta), 0.00001);
      float diff = (dist - uRestLength) / dist;
      if (k == 0) {
        pts[k + 1] -= delta * diff;
      } else if (k == 19) {
        pts[k] += delta * diff;
      } else {
        pts[k] += delta * diff * 0.5;
        pts[k + 1] -= delta * diff * 0.5;
      }
    }
  }
  int idx = int(u * 20.999);
  float s = float(idx) / 20.0;
  vec2 spring = mix(anchorA, anchorB, s) + vec2(0.0, -sin(s * 3.14159265) * (0.85 + 0.45 * sin(ph * TAU * 2.0)));
  vec2 pos = mix(spring, pts[idx], uOn);
  vec3 center = vec3(pos.x, pos.y, 0.0);
  float shade = s;
  float pscale = (idx == 0 || idx == 20) ? 1.5 : 1.05;
  vec3 col = (idx == 0 || idx == 20) ? vec3(0.95, 0.60, 0.18) : vec3(0.55, 0.62, 0.72);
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
