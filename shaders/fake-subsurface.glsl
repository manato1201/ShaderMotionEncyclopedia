// 疑似の透過光(薄い部分が光る)
// 背後の光が物体を通り抜けて視線へ届く分を、視線 V と光の向きの関係で近似する。
// 法線で少しずらした向きとの内積を累乗すると、縁に近い薄い所ほど光る。
// uOn=0 では不透明な拡散だけになる。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix・cameraPosition は Three.js が渡す。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す。uOn で比較の off / on を切り替える。

//== vertex ==
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;

void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPosW = world.xyz;
  mat3 m = mat3(modelMatrix);
  // 余因子行列(= det × 逆転置)で法線を移す。非一様スケールでも向きが正しい
  vNormalW = normalize(cross(m[1], m[2]) * normal.x + cross(m[2], m[0]) * normal.y + cross(m[0], m[1]) * normal.z);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uOn;           // 比較用: 1 = この技法を使う / 0 = 使わない
uniform vec3 uBaseColor;
uniform vec3 uLightDir;      // 光へ向かう向き(ワールド)
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
uniform vec3 uTransColor;    // 透過光の色
uniform vec3 uBackDir;       // 背後の光へ向かう向き(ワールド)
uniform float uTransPower;   // 透過の指数
uniform float uTransStrength; // 透過の強さ

varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;

void main() {
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  vec3 L = normalize(uLightDir);
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  float diff = max(dot(N, L), 0.0);
  vec3 back = normalize(uBackDir);
  vec3 through = normalize(-back + N * 0.35);   // 法線でずらして縁へ広げる
  float edge = pow(1.0 - max(dot(N, V), 0.0), 1.5);   // 縁ほど薄いとみなす
  float trans = pow(max(dot(V, through), 0.0), uTransPower) * uTransStrength * (0.25 + 0.75 * edge);
  vec3 col = uBaseColor * (ambient + uLightColor * diff) / 3.14159265
           + uTransColor * trans * uOn;

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
