// 汚れ
// ドラム缶の側面 uv に対して、まだらな汚れ(fbm)・上から垂れる筋(縦に伸ばしたノイズ)・
// 下部の黒ずみ・錆の斑点を重ね、汚れマスクで色と光沢を落とす。uOn = 0 では塗りたての面。
// Three.js の ShaderMaterial 用。position・normal・uv と行列は Three.js が渡す。

//== vertex ==
varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vWorld;
varying float vDepth;

void main() {
  vUv = uv;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uTime;
uniform float uLoop;         // ループ秒数(6)
uniform float uOn;           // 1 = 汚れあり / 0 = 塗りたて(比較用)
uniform float uGrime;        // 汚れ量(1.0)
uniform vec3 uPaint;         // 塗装の色
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vWorld;
varying float vDepth;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 345.45));
  p += dot(p, p + 34.345);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1, 0)), u.x),
             mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * vnoise(p);
    p *= 2.13;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = vUv;
  // まだらな汚れ
  float blotch = smoothstep(0.42, 0.78, fbm(uv * vec2(9.0, 5.0)));
  // 上から垂れる筋: 横だけ細かいノイズを縦に引き伸ばし、上ほど濃く
  float streakNoise = vnoise(vec2(uv.x * 90.0, uv.y * 2.0));
  float streak = smoothstep(0.62, 0.9, streakNoise) * smoothstep(0.15, 0.95, uv.y);
  // 下部の黒ずみと、縁(上下の端)に溜まる汚れ
  float bottom = smoothstep(0.30, 0.0, uv.y);
  float edge = smoothstep(0.06, 0.0, min(uv.y, 1.0 - uv.y));
  float grime = clamp(blotch * 0.75 + streak * 0.65 + bottom * 0.8 + edge * 0.5, 0.0, 1.0);
  grime *= uGrime * uOn;
  // 錆: 汚れが濃く下部に近い所だけ斑点状に
  float rust = smoothstep(0.55, 0.8, fbm(uv * vec2(22.0, 14.0) + 7.3))
             * smoothstep(0.65, 0.1, uv.y) * uOn * uGrime;

  vec3 albedo = uPaint;
  albedo = mix(albedo, vec3(0.16, 0.14, 0.11), grime * 0.85);       // 汚れの色
  albedo = mix(albedo, vec3(0.42, 0.20, 0.09), clamp(rust, 0.0, 1.0) * 0.9); // 錆

  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vWorld);
  float ndl = max(dot(N, uLightDir), 0.0);
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  // 光沢は汚れた所ほど落ちる
  vec3 H = normalize(uLightDir + V);
  float spec = pow(max(dot(N, H), 0.0), 60.0) * (1.0 - grime * 0.9) * (1.0 - rust * 0.8);
  vec3 col = albedo * (ambient + uLightColor * ndl) + uLightColor * spec * 0.55;

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
