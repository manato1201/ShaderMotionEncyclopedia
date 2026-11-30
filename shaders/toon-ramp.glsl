// トゥーンの段階陰影(N·L を段に量子化する)
// 光の当たり具合 N·L(0..1)を steps 段の値に丸め、段の境目だけを細い幅でなめらかにつなぐ。
// 環境光も法線であまり変えず平らに寄せ、ハイライトは小さな円でくっきり切ると、セル画のような面の分かれ方になる。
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
uniform float uSteps;      // 段の数(2 以上)
uniform float uEdgeSoft;   // 段の境目のぼかし幅(N·L の幅。0 でくっきり)
uniform float uSpecSize;   // ハイライトの大きさ(N·H がこの値より 1 に近い所を光らせる)
uniform float uToon;       // 比較用: 0 = なめらかな陰影 / 1 = 段の陰影
uniform vec3 uLightDir;    // 光へ向かう向き(ワールド)
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;

// N·L(0..1)を steps 段の値(0, 1/(steps-1), …, 1)に丸める。境目の手前 soft の幅だけ次の段へなめらかに上がる
float toonLevel(float ndl, float steps, float soft) {
  float x = ndl * steps;
  float w = clamp(soft * steps, 1e-4, 1.0);
  float level = floor(x) + smoothstep(1.0 - w, 1.0, fract(x));
  return min(level, steps - 1.0) / (steps - 1.0);
}

void main() {
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  vec3 H = normalize(uLightDir + V);
  float ndl = max(dot(N, uLightDir), 0.0);
  float ndh = max(dot(N, H), 0.0);
  float steps = max(floor(uSteps + 0.5), 2.0);

  // 拡散: なめらか(N·L そのまま)と段(丸めた値)を比較用に切り替える
  float diffuse = mix(ndl, toonLevel(ndl, steps, uEdgeSoft), uToon);

  // 鏡面: なめらかなら指数のローブ、段なら N·H のしきい値で切った小さな円
  float specSmooth = pow(ndh, 48.0) * step(0.0, ndl);
  float soft = max(uEdgeSoft, 1e-3);
  float specToon = smoothstep(1.0 - uSpecSize - soft, 1.0 - uSpecSize, ndh) * step(1e-3, ndl);
  float spec = mix(specSmooth, specToon, uToon) * 0.35;

  // 環境光: 段の陰影では上下の差を小さくして平らに寄せる(影の段が 1 色にまとまる)
  float sky = mix(N.y * 0.5 + 0.5, 0.6, uToon);
  vec3 ambient = mix(uGroundColor, uSkyColor, sky);

  vec3 col = uBaseColor * (ambient + uLightColor * diffuse) / 3.14159265 + uLightColor * spec;

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
