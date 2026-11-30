// ドミノの連鎖を頂点シェーダーで倒す(GLSL)
// 列に並んだ柱をドミノに見立て、柱ごとの角度を閉じた式で決めて、前の下の辺を支点に回す。
//   倒れようとする角度 θ = 90°·(τ / D)²。次の柱の角度が φ なら、θ は φ + asin((S·cosφ − T) / H) を超えない(次の柱の背面で止まる)。
//   次の柱が倒れ始めるのは、前の柱が直立の次の柱に当たるまでの時間 D·√(asin((S − T)/H) / 90°) だけ後。
// 角度は列の最後から前へ順に決めるので、t だけで全部が決まる。物理演算も前のフレームの状態も要らない。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix は Three.js が渡す。
// @harness geometry=boxes

//== vertex ==
uniform float uTime;        // 秒
uniform float uLoop;        // @default 8
uniform float uStart;       // @default 0.4
uniform float uFall;        // @default 0.6
uniform float uHeight;      // @default 3
uniform float uThick;       // @default 0.35
uniform float uSpacing;     // @default 1.8
uniform float uCount;       // @default 8

varying vec3 vNormalW;
varying float vFallen;

float restAngle(float phi) {
  return phi + asin(clamp((uSpacing * cos(phi) - uThick) / uHeight, -1.0, 1.0));
}

// k 番目(1..uCount)の柱の角度
float dominoAngle(float k, float t) {
  float delay = uFall * sqrt(restAngle(0.0) / 1.5707963);
  float next = 1.5707963;   // 最後の柱は床まで倒れる
  float a = 0.0;
  for (int j = 16; j >= 1; j--) {
    float fj = float(j);
    if (fj > uCount) continue;
    float tau = clamp(t - uStart - (fj - 1.0) * delay, 0.0, uFall);
    float free = 1.5707963 * (tau / uFall) * (tau / uFall);
    float limit = fj == uCount ? 1.5707963 : restAngle(next);
    a = min(free, limit);
    if (fj <= k) break;
    next = a;
  }
  return a;
}

void main() {
  vec3 p = position;
  vec3 n = normal;
  float t = mod(uTime, uLoop);
  float back = 1.0 - smoothstep(uLoop - 1.4, uLoop - 0.4, t);   // 最後に起き上がる
  // 柱(x = ±1.6、z = −1.8k)だけを倒す。奥(−Z)へ倒れ、支点は柱の奥側の下の辺
  float isCol = step(1.3, abs(p.x)) * step(abs(p.x), 1.9) * step(p.z, -1.0);
  float k = floor((-p.z + 0.9) / uSpacing);
  float th = isCol * dominoAngle(k, t) * back;
  float pz = -k * uSpacing - uThick * 0.5;     // 支点の z
  float u = -(p.z - pz);                        // 前(−Z)向きの座標
  float c = cos(th), s = sin(th);
  vec2 r = vec2(u * c + p.y * s, -u * s + p.y * c);
  p = vec3(p.x, r.y, pz - r.x);
  vec2 nr = vec2(-n.z * c + n.y * s, n.z * s + n.y * c);
  n = vec3(n.x, nr.y, -nr.x);

  vNormalW = normalize(mat3(modelMatrix) * n);
  vFallen = th / 1.5707963;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(p, 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vFallen;

void main() {
  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = mix(vec3(0.85, 0.82, 0.78), vec3(1.0, 0.44, 0.38), vFallen);   // 倒れるほど珊瑚色
  gl_FragColor = vec4(base * (0.2 + 0.8 * ndl), 1.0);
}
