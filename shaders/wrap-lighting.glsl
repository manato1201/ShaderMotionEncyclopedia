// 回り込む光(ラップ照明)
// ふつうの拡散 max(N·L, 0) は N·L = 0 の所で光が切れる。(N·L + w) / (1 + w) にすると、
// 明るい側の最大は 1 のまま、光の届く境目が N·L = −w まで影の側へ回り込む。
// 回り込んだ分(ふつうの拡散との差)にだけ暖かい色を混ぜると、布や肌の中を光が透けて回ったように見える。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix・cameraPosition は Three.js が渡す。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す。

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
uniform vec3 uScatterColor;  // 回り込んだ光の色(透けた感じの色味)
uniform float uWrap;         // 回り込みの量 w(0 = ふつうの拡散)
uniform float uScatter;      // 回り込んだ分に色味を混ぜる割合
uniform float uWrapOn;       // 比較用: 0 = ふつうの拡散 / 1 = ラップ照明
uniform vec3 uLightDir;      // 光へ向かう向き(ワールド)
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
  vec3 N = normalize(vNormalW) * (gl_FrontFacing ? 1.0 : -1.0);
  vec3 V = normalize(cameraPosition - vPosW);
  float ndl = dot(N, uLightDir);

  float lambert = max(ndl, 0.0);
  float w = max(uWrap, 0.0);
  float wrapped = max((ndl + w) / (1.0 + w), 0.0);   // N·L = −w で 0、N·L = 1 で 1
  float diffuse = mix(lambert, wrapped, uWrapOn);
  // ふつうの拡散より増えた分 = 影の側へ回り込んだ光。ここにだけ色味を付ける
  float extra = max(diffuse - lambert, 0.0);
  vec3 tint = mix(vec3(1.0), uScatterColor, uScatter);

  vec3 H = normalize(uLightDir + V);
  float spec = pow(max(dot(N, H), 0.0), 32.0) * 0.12 * step(0.0, ndl);
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);

  vec3 col = uBaseColor * (ambient + uLightColor * (diffuse - extra)) / 3.14159265;
  col += uBaseColor * tint * uLightColor * extra / 3.14159265;
  col += uLightColor * spec;

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
