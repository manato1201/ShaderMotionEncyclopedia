// ディゾルブ(ノイズで溶けて消える)
// 物体の座標から作ったノイズ n としきい値を比べ、しきい値を下回った画素を discard で捨てる。
// 捨てる境目のすぐ外側だけを明るくすると、燃えて消えるような縁になる。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix・cameraPosition は Three.js が渡す。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す。

//== vertex ==
varying vec3 vObjPos;
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;

void main() {
  vObjPos = position;                       // ノイズは物体の座標で取る(動かしても模様がずれない)
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uProgress;     // 0 = 全部ある / 1 = 全部消える
uniform float uEdgeWidth;    // 光る縁の幅(ノイズの値の幅)
uniform float uNoiseScale;   // ノイズの細かさ
uniform float uEdgeGlow;     // 縁の明るさ(1 を超えるとブルームで光る)
uniform float uFade;         // 比較用: 1 = ノイズを使わず、透明度で一様に消す
uniform vec3 uBaseColor;
uniform vec3 uEdgeColor;
uniform vec3 uLightDir;      // 光へ向かう向き(ワールド)
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec3 vObjPos;
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;

float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}

// 値ノイズ(格子の 8 隅の乱数を滑らかに補間)
float vnoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  float a = mix(hash13(i), hash13(i + vec3(1, 0, 0)), u.x);
  float b = mix(hash13(i + vec3(0, 1, 0)), hash13(i + vec3(1, 1, 0)), u.x);
  float c = mix(hash13(i + vec3(0, 0, 1)), hash13(i + vec3(1, 0, 1)), u.x);
  float d = mix(hash13(i + vec3(0, 1, 1)), hash13(i + vec3(1, 1, 1)), u.x);
  return mix(mix(a, b, u.y), mix(c, d, u.y), u.z);
}

float fbm(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + 17.1;
    a *= 0.5;
  }
  return v / 0.9375;
}

void main() {
  float n = smoothstep(0.22, 0.78, fbm(vObjPos * uNoiseScale));   // 0..1 に広げる
  float w = max(uEdgeWidth, 1e-4);
  float cut = uProgress * (1.0 + w);        // 縁の幅ぶん先まで進め、1 で縁も残らないようにする
  float alpha = 1.0;
  float edge = 0.0;
  if (uFade > 0.5) {
    alpha = 1.0 - uProgress;
    if (alpha < 0.004) discard;
  } else {
    if (n <= cut - w) discard;              // ここで溶けて消える(<= にして progress 1 で n = 1 の所も消す)
    edge = 1.0 - smoothstep(cut - w, cut, n);   // 境目に近いほど 1
  }

  // 両面を描く。裏(内側)は暗くして、殻の厚みがないことを目立たせない
  float facing = gl_FrontFacing ? 1.0 : -1.0;
  vec3 N = normalize(vNormalW) * facing;
  vec3 V = normalize(cameraPosition - vPosW);
  vec3 H = normalize(uLightDir + V);
  float ndl = max(dot(N, uLightDir), 0.0);
  float spec = pow(max(dot(N, H), 0.0), 48.0) * 0.25 * ndl;
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 base = uBaseColor * (gl_FrontFacing ? 1.0 : 0.3);
  vec3 col = base * (ambient + uLightColor * ndl) / 3.14159265 + uLightColor * spec;
  col += uEdgeColor * edge * uEdgeGlow;

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, alpha);
}
