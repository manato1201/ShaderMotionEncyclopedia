// 半球の環境光
// 環境光を、法線の上下で空の色と地面の色を混ぜて作る。
// 上向き(N.y=1)で空の色、下向き(N.y=-1)で地面の色、その間は滑らかに混ざる。
// uOn=0 では空と地面の平均の一様な環境光になる。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix・cameraPosition は Three.js が渡す。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す。uOn で比較の off / on を切り替える。

//== vertex ==
varying vec3 vNormalW;
varying float vDepth;

void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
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
uniform vec3 uSkyColor;    // 舞台共通の環境光。この項目は専用の uSkyTint / uGroundTint を使うため未使用
uniform vec3 uGroundColor; // 同上
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
uniform vec3 uSkyTint;       // 空の色
uniform vec3 uGroundTint;    // 地面の色
uniform float uAmbientStrength; // 環境光の強さ

varying vec3 vNormalW;
varying float vDepth;

void main() {
  vec3 N = normalize(vNormalW);
  vec3 L = normalize(uLightDir);
  float diff = max(dot(N, L), 0.0);
  vec3 hemi = mix(uGroundTint, uSkyTint, N.y * 0.5 + 0.5);
  vec3 flatAmbient = (uSkyTint + uGroundTint) * 0.5;
  vec3 env = mix(flatAmbient, hemi, uOn) * uAmbientStrength;
  vec3 col = uBaseColor * (env + uLightColor * diff * 0.6) / 3.14159265;

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
