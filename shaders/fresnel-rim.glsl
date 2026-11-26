// フレネルのリム光(輪郭の縁を光らせる)
// 視線と面の法線がなす角が浅い所(= 輪郭の近く)ほど 1 に近づく値 (1 - N·V)^p を作り、縁の色として足す。
// p が大きいほど縁は細く鋭くなる。影の側に寄せると、暗い背景から形が切り出される。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix・cameraPosition は Three.js が渡す。

//== vertex ==
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;

void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform vec3 uBaseColor;
uniform vec3 uRimColor;
uniform float uRimPower;      // 縁の鋭さ(指数 p)
uniform float uRimStrength;   // 縁の明るさ
uniform float uRimShadowBias; // 0 = 全周 / 1 = 光の当たらない側だけ
uniform float uRimOn;         // 比較用: 0 = リムなし
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;

void main() {
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  float ndv = clamp(dot(N, V), 0.0, 1.0);

  // ふつうの光(拡散+鏡面+環境)
  vec3 H = normalize(uLightDir + V);
  float ndl = max(dot(N, uLightDir), 0.0);
  float spec = pow(max(dot(N, H), 0.0), 64.0) * 0.3 * ndl;
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 col = uBaseColor * (ambient + uLightColor * ndl) / 3.14159265 + uLightColor * spec;

  // フレネルの項: 輪郭に近いほど 1
  float fresnel = pow(1.0 - ndv, max(uRimPower, 0.01));
  // 影の側に寄せる重み(光の向きと逆を向く面ほど 1)
  float away = 0.5 - 0.5 * dot(N, uLightDir);
  float side = mix(1.0, smoothstep(0.15, 0.85, away), uRimShadowBias);
  col += uRimColor * fresnel * side * uRimStrength * uRimOn;

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
