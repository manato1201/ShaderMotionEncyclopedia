// ねじれの変形(頂点シェーダー)
// 高さ y に比例した角度 a = k·y で、頂点を Y 軸まわりに回す(k = 頂上の角度 ÷ 高さ)。
// 法線は同じだけ回すだけでは足りない。高さで角度が変わる分だけ面が傾くので、回す前に
//   n.y -= k · (x·n.z − z·n.x)
// を引いてから回す(変形の行列の逆転置を、この変形について書き下した式)。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix・cameraPosition は Three.js が渡す。

//== vertex ==
uniform float uTwist;    // 頂上でのねじれの最大角(ラジアン)
uniform float uAmount;   // いまのねじれ具合(−1..1。時間で動かす)
uniform float uHeight;   // 塔の高さ(物体の座標)
uniform float uRigid;    // 比較用: 1 = ねじらず、全体を中ほどの角度で回すだけ

varying vec3 vObjPos;
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;

void main() {
  float total = uTwist * uAmount;
  float k = uRigid > 0.5 ? 0.0 : total / uHeight;          // 高さ 1 あたりの角度
  float a = uRigid > 0.5 ? total * 0.5 : k * position.y;
  float c = cos(a);
  float s = sin(a);
  vec3 p = vec3(position.x * c - position.z * s, position.y, position.x * s + position.z * c);

  vec3 n = normal;
  n.y -= k * (position.x * n.z - position.z * n.x);       // 高さで角度が変わる分の傾き
  n = vec3(n.x * c - n.z * s, n.y, n.x * s + n.z * c);

  vObjPos = position;
  vec4 world = modelMatrix * vec4(p, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * n);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform vec3 uBaseColor;
uniform vec3 uLineColor;    // 面の中央の縦の線(ねじれが読める)
uniform float uBands;       // 横の溝の数
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
uniform float uHeight;

varying vec3 vObjPos;
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;

void main() {
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  vec3 H = normalize(uLightDir + V);
  float ndl = max(dot(N, uLightDir), 0.0);
  float spec = pow(max(dot(N, H), 0.0), 48.0) * 0.25 * ndl;
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);

  // 模様は変形前の座標で決める(ねじれと一緒に回る)
  float ang = atan(vObjPos.z, vObjPos.x);                        // −π..π
  float face = abs(fract(ang / 1.5707963 + 0.5) - 0.5);          // 面の中央で 0
  float stripe = 1.0 - smoothstep(0.012, 0.03, face);
  float band = abs(fract(vObjPos.y / uHeight * uBands) - 0.5);
  float groove = smoothstep(0.44, 0.5, band);
  vec3 base = uBaseColor * (1.0 - 0.35 * groove);

  vec3 col = base * (ambient + uLightColor * ndl) / 3.14159265 + uLightColor * spec;
  col = mix(col, uLineColor * (0.35 + 0.65 * ndl) * 1.6, stripe);

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
