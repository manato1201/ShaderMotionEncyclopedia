// 鏡面反射(Phong と Blinn-Phong)
// 光の向き L と視線の向き V の中間 H = normalize(L + V) を作り、
// pow(max(N·H, 0), shininess) を鏡面の明るさにする。指数が大きいほどハイライトは小さく鋭い。
// uOn=0 で拡散だけになる。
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
uniform float uShininess;    // 光沢の指数(大きいほどハイライトが小さい)
uniform float uSpecStrength; // 鏡面の強さ

varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;

void main() {
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  vec3 L = normalize(uLightDir);
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  float ndl = dot(N, L);
  float diff = max(ndl, 0.0);
  vec3 H = normalize(L + V);   // ハーフベクトル
  float spec = pow(max(dot(N, H), 0.0), uShininess) * uSpecStrength;
  spec *= smoothstep(-0.1, 0.1, ndl);   // 影の側へ漏らさない
  vec3 col = uBaseColor * (ambient + uLightColor * diff) / 3.14159265
           + uLightColor * spec * uOn;

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
