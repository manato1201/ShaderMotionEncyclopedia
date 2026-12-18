// リロードの手とマガジンの動きを頂点シェーダーで再現する(GLSL)
// インスタンス 8 個: 銃口・銃身・グリップ・マガジン・左手・右手・ポーチ・落下マガジン。
// 区間ごとの補間はデモの three.ts と同じ時刻割りにしてある。
// @harness geometry=sphere radius=0.09 instances=8

//== vertex ==
uniform float uTime;   // 秒
uniform float uLoop;   // @default 6
varying vec3 vNormal;
varying float vKind;
float seg(float t, float a, float b) {
  float u = clamp((t - a) / (b - a), 0.0, 1.0);
  return u * u * (3.0 - 2.0 * u);
}
void main() {
  float x = mod(uTime, uLoop);
  float tilt = -0.38 * (seg(x, 1.2, 1.6) - seg(x, 3.4, 3.9));
  vec3 gun = vec3(0.38, 1.38, 0.0);
  vec3 magWell = vec3(0.34, 1.20, 0.0);
  vec3 pouch = vec3(0.02, 0.98, 0.30);
  vec3 handL = vec3(0.68, 1.32, 0.03);
  vec3 mag = magWell;
  vec3 dropped = vec3(0.34, -1.0, 0.12);
  if (x >= 1.2 && x < 1.7) {
    mag = mix(magWell, magWell + vec3(-0.02, -0.16, 0.02), seg(x, 1.55, 1.7));
    handL = mag + vec3(0.0, 0.05, 0.03);
  } else if (x >= 1.7 && x < 2.3) {
    float u = (x - 1.7) / 0.6;
    dropped = vec3(0.32 + u * 0.06, max(1.04 - 2.94 * u * u, 0.12), 0.04 + u * 0.08);
    mag = vec3(0.0, -1.0, 0.0);
    handL = mix(magWell + vec3(0.0, -0.1, 0.05), pouch, seg(x, 1.8, 2.3));
  } else if (x >= 2.3 && x < 2.9) {
    dropped = vec3(0.38, 0.12, 0.12);
    handL = mix(pouch, pouch + vec3(0.10, 0.10, -0.08), seg(x, 2.3, 2.9));
    mag = handL + vec3(0.02, -0.08, -0.02);
  } else if (x >= 2.9 && x < 3.6) {
    dropped = vec3(0.38, 0.12, 0.12);
    mag = mix(pouch + vec3(0.12, 0.02, -0.10), magWell, seg(x, 2.9, 3.45));
    handL = mag + vec3(-0.02, -0.10, 0.04);
  } else if (x >= 3.6 && x < 4.3) {
    dropped = vec3(0.38, 0.12, 0.12);
    float pull = seg(x, 3.6, 3.95) - seg(x, 3.95, 4.2);
    handL = mix(vec3(0.30, 1.44, 0.10), vec3(0.10, 1.44, 0.10), pull);
  } else if (x >= 4.3) {
    dropped = vec3(0.38, 0.12, 0.12);
  }
  vec3 muzzle = gun + vec3(cos(tilt), sin(tilt), 0.0) * 0.67;
  vec3 pts[8];
  pts[0] = muzzle;
  pts[1] = gun;
  pts[2] = vec3(0.16, 1.28, -0.04);
  pts[3] = mag;
  pts[4] = handL;
  pts[5] = vec3(0.16, 1.28, -0.04);
  pts[6] = pouch;
  pts[7] = dropped;
  int idx = int(gl_InstanceID);
  vKind = float(idx) / 7.0;
  vNormal = normal;
  gl_Position = projectionMatrix * viewMatrix * vec4(pts[idx] + position, 1.0);
}

//== fragment ==
varying vec3 vNormal;
varying float vKind;
void main() {
  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float ndl = max(dot(normalize(vNormal), L), 0.0);
  vec3 base = mix(vec3(0.25, 0.30, 0.35), vec3(1.0, 0.55, 0.20), vKind);
  gl_FragColor = vec4(base * (0.25 + 0.85 * ndl), 1.0);
}
