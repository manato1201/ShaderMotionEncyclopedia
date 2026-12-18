// カールノイズの粒子(インスタンス描画の頂点シェーダー)
// 粒ごとに生まれる場所(台座の天面の円の中)と生まれる時刻を番号から決め、年齢 age = fract(t ÷ 寿命 + 乱数) で
// まっすぐ上がる位置を作る。その位置でノイズの場から横のずれを読み、年齢に比例して足す(t から積分しない閉じた式)。
// on は 3 つのノイズ ψ の回転(curl ψ)をずれにする。回転の場は湧き出しも吸い込みもない(発散が 0)ので、
// 粒が 1 か所に集まったり穴が開いたりせず、渦を巻く流れになる。off はノイズの勾配をずれにする(山に集まり、谷が空く)。
// Three.js の ShaderMaterial を InstancedMesh に当てて使う。position・normal・viewMatrix・projectionMatrix は Three.js が渡す。

//== vertex ==
uniform float uTime;       // 秒
uniform float uLoop;       // ループの秒数(寿命の整数倍にする)
uniform float uLife;       // 粒の寿命(秒)
uniform float uRadius;     // 生まれる円の半径(m)
uniform float uBaseY;      // 生まれる高さ(m)
uniform float uRise;       // 一生で上がる高さ(m)
uniform float uAmp;        // ずれの大きさ(m)
uniform float uFreq;       // 場の細かさ
uniform float uSize;       // 粒の大きさ(m)
uniform float uCurlOn;     // 比較用: 0 = ノイズの勾配をずれに / 1 = カール(回転)をずれに

varying float vAge;
varying vec3 vNormalW;
varying float vTint;
varying vec2 vCorner;

float hash11(float x) {
  return fract(sin(x * 91.3458) * 47453.5453);
}
float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}
float vnoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  float a = mix(hash13(i), hash13(i + vec3(1, 0, 0)), u.x);
  float b = mix(hash13(i + vec3(0, 1, 0)), hash13(i + vec3(1, 1, 0)), u.x);
  float c = mix(hash13(i + vec3(0, 0, 1)), hash13(i + vec3(1, 0, 1)), u.x);
  float d = mix(hash13(i + vec3(0, 1, 1)), hash13(i + vec3(1, 1, 1)), u.x);
  return mix(mix(a, b, u.y), mix(c, d, u.y), u.z) * 2.0 - 1.0;   // −1..1
}
// 3 成分のノイズ(成分ごとに座標をずらす)= ポテンシャル ψ
vec3 psi(vec3 p) {
  return vec3(vnoise(p), vnoise(p + vec3(31.4, 7.1, 3.3)), vnoise(p + vec3(5.9, 19.7, 41.2)));
}
// 偏微分は中心差分。on = curl ψ = (∂ψz/∂y − ∂ψy/∂z, ∂ψx/∂z − ∂ψz/∂x, ∂ψy/∂x − ∂ψx/∂y)
// off = ∇ψx(1 つ目のノイズの勾配。山へ向かって押すので、湧き出しと吸い込みができる)
vec3 flowField(vec3 p, bool useCurl) {
  const float e = 0.05;
  vec3 dx = psi(p + vec3(e, 0, 0)) - psi(p - vec3(e, 0, 0));
  vec3 dy = psi(p + vec3(0, e, 0)) - psi(p - vec3(0, e, 0));
  vec3 dz = psi(p + vec3(0, 0, e)) - psi(p - vec3(0, 0, e));
  vec3 v = useCurl ? vec3(dy.z - dz.y, dz.x - dx.z, dx.y - dy.x) : vec3(dx.x, dy.x, dz.x);
  return v / (2.0 * e);
}

void main() {
  float id = float(gl_InstanceID);
  float ang = hash11(id * 1.37) * 6.2831853;
  float rad = sqrt(hash11(id * 2.91)) * uRadius;
  vec3 birth = vec3(cos(ang) * rad, uBaseY, sin(ang) * rad);
  float age = fract(uTime / uLife + hash11(id * 4.13));       // 0..1(寿命で 1 周)
  vec3 straight = birth + vec3(0.0, age * uRise, 0.0);

  // 場は時間でゆっくり回す(ループの 1 周で元に戻る円)
  float a = 6.2831853 * uTime / uLoop;
  vec3 q = straight * uFreq + vec3(cos(a), 0.0, sin(a)) * 0.6;
  vec3 field = flowField(q, uCurlOn > 0.5) * 0.25;
  vec3 pos = straight + field * uAmp * age;

  float size = uSize * sin(3.14159265 * age) * (0.6 + 0.4 * hash11(id * 7.7));   // 生まれて育ち、消える
  vAge = age;
  vTint = hash11(id * 9.1);
  vNormalW = normal;
  // カメラを向く光の板(大きさを粒ごとに散らす)
  vCorner = position.xy;
  vec4 view = viewMatrix * vec4(pos, 1.0);
  view.xy += position.xy * size * (1.6 + 3.4 * pow(hash11(id * 5.7), 3.0));
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform float uGlow;
uniform vec3 uLightDir;

varying float vAge;
varying vec3 vNormalW;
varying float vTint;
varying vec2 vCorner;

void main() {
  float r2 = dot(vCorner, vCorner);
  if (r2 > 1.0) discard;
  float core = exp(-r2 * 14.0);
  float halo = exp(-r2 * 3.0) * (1.0 - r2);
  vec3 base = mix(uColorA, uColorB, vTint);
  float young = 1.0 - vAge; // 生まれたばかりほど明るい
  vec3 col = base * halo * (0.45 + uGlow * young * 0.7) + mix(base, vec3(1.0), 0.6) * core * (0.4 + young * 0.8);
  gl_FragColor = vec4(col, clamp(halo + core, 0.0, 1.0));
}
