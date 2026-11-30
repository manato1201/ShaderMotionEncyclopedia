// 砕けて飛び散る破片を頂点シェーダーで動かす(GLSL / インスタンス描画)
// gl_InstanceID 番目の破片の、割れる前の位置・初速・回転の軸と回数をハッシュ(固定シード)から決め、破裂からの時間で放物線に乗せる。
// 回転の角速度は「着地までに 90° × 回数」になるように決めるので、着地の瞬間に向きがそろう。着地の後は床を少し滑って止まる。
// ここでは破片を平たい楕円体(球を軸ごとに伸ばしたもの)で代用している(最小の舞台が球のインスタンス描画のため)。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う(position・normal・viewMatrix・projectionMatrix は Three.js が渡す)。
// @harness geometry=sphere radius=1 instances=24

//== vertex ==
uniform float uTime;       // 秒
uniform float uLoop;       // @default 8
uniform float uBurst;      // @default 1
uniform float uGravity;    // @default 9.8
uniform float uLift;       // @default 2.2
uniform float uSlide;      // @default 0.3
uniform float uFriction;   // @default 5
uniform float uSeed;       // @default 5

varying vec3 vNormalW;
varying float vHue;

float hash(float i, float s) {
  return fract(sin(i * 127.1 + s * 311.7) * 43758.5453);
}

mat3 rotX(float a) { float c = cos(a), s = sin(a); return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); }
mat3 rotZ(float a) { float c = cos(a), s = sin(a); return mat3(c, s, 0.0, -s, c, 0.0, 0.0, 0.0, 1.0); }

void main() {
  float id = float(gl_InstanceID);
  // 割れる前: 4 × 3 × 2 の格子に並べた破片(1 個 0.3 × 0.3 × 0.45。hs は半分の大きさ)
  vec3 cell = vec3(mod(id, 4.0), mod(floor(id / 4.0), 3.0), floor(id / 12.0));
  vec3 hs = vec3(0.15, 0.15, 0.225);
  vec3 c0 = vec3(-0.6 + 0.3 * cell.x + 0.15, 0.15 + 0.3 * cell.y, -0.45 + 0.45 * cell.z + 0.225);
  vec3 dir = normalize(c0 - vec3(0.0, 0.2, 0.0));
  vec3 v = dir * mix(1.4, 2.6, hash(id, uSeed));
  v.y += uLift;
  float axisX = step(0.5, hash(id, uSeed + 1.0));        // 1 = X 軸、0 = Z 軸
  float turns = 1.0 + floor(hash(id, uSeed + 2.0) * 3.0);
  float odd = mod(turns, 2.0);
  float hy = mix(hs.y, mix(hs.x, hs.z, axisX), odd); // 着地したときの縦の半分

  float t = mod(uTime, uLoop);
  float tau = max(t - uBurst, 0.0);
  float land = (v.y + sqrt(v.y * v.y + 2.0 * uGravity * (c0.y - hy))) / uGravity;
  float tf = min(tau, land);
  vec3 p = c0 + v * tf;
  p.y = c0.y + v.y * tf - 0.5 * uGravity * tf * tf;
  if (tau > land) {
    float d = (1.0 - exp(-uFriction * (tau - land))) / uFriction;
    p.xz += v.xz * uSlide * d;
    p.y = hy;
  }
  float ang = turns * 1.5707963 * tf / land;
  mat3 R = axisX > 0.5 ? rotX(ang) : rotZ(-ang);

  vNormalW = R * normalize(normal / hs);
  vHue = hash(id, uSeed + 3.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(p + R * (position * hs), 1.0);
}

//== fragment ==
varying vec3 vNormalW;
varying float vHue;

void main() {
  vec3 L = normalize(vec3(-0.4, 0.8, 0.5));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 base = vec3(0.89, 0.87, 0.84) * (0.9 + 0.1 * vHue);
  gl_FragColor = vec4(base * (0.2 + 0.8 * ndl), 1.0);
}
