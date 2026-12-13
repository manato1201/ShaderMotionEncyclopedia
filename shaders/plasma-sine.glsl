// サインのプラズマ(複数の sin の和を色の表で引く)
// 物体の座標と位相で決まる sin を 3 本足し、合計を cos の周期の色の表で引く。
// uPhase はループ 1 周で 2π 進む位相。時間の係数は整数倍なので頭と尻が一致する。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す。

//== vertex ==
varying vec3 vObjPos;
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;

void main() {
  vObjPos = position;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uPhase;   // 位相(0..2π でループ)
uniform float uScale;   // sin の周波数
uniform float uOn;      // 比較用: 0 = 単色
uniform vec3 uBaseColor;
uniform vec3 uLightDir;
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

void main() {
  vec3 p = vObjPos * uScale;
  float v = sin(p.x + uPhase)
          + sin(p.y * 1.3 - uPhase)
          + sin((p.x + p.y) * 0.7 + uPhase * 2.0);
  v /= 3.0;  // -1..1
  // 色の表: cos の周期で引くと、値が一周しても色が滑らかにつながる
  vec3 plasma = 0.5 + 0.5 * cos(6.2831853 * (v * 0.5 + vec3(0.0, 0.33, 0.67)));
  vec3 albedo = mix(uBaseColor, plasma, uOn);

  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  vec3 H = normalize(uLightDir + V);
  float ndl = max(dot(N, uLightDir), 0.0);
  float spec = pow(max(dot(N, H), 0.0), 48.0) * 0.2 * ndl;
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 col = albedo * (ambient + uLightColor * ndl) / 3.14159265 + uLightColor * spec;

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
