// 視差遮蔽マッピング(Parallax Occlusion Mapping。石畳のへこみの奥行き)
// 平らな板のまま、画素ごとに「視線が高さの図のどこに当たるか」を段で探し、その位置の色と法線を使う。
// 斜めから見ると、手前の石が奥の目地を隠し、目地が本当に掘れているように見える。
// 高さの図は石畳の式(段ごとに半分ずらした角丸の四角)で、テクスチャを使わずに作る。
// 板は PlaneGeometry(uv の u が物体の +X、v が物体の +Y)を前提に、接線をその 2 軸から作る。
// Three.js の ShaderMaterial 用。position・normal・uv・modelMatrix・viewMatrix・projectionMatrix・cameraPosition は Three.js が渡す。

//== vertex ==
varying vec2 vUv;
varying vec3 vPosW;
varying vec3 vNormalW;
varying vec3 vTangentW;
varying vec3 vBitangentW;
varying float vDepth;

void main() {
  vUv = uv;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPosW = world.xyz;
  mat3 m = mat3(modelMatrix);
  vNormalW = normalize(m * normal);
  vTangentW = normalize(m * vec3(1.0, 0.0, 0.0));     // uv の u の向き
  vBitangentW = normalize(m * vec3(0.0, 1.0, 0.0));   // uv の v の向き
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uPomOn;     // 比較用: 0 = 法線だけ(位置はずらさない)/ 1 = 視差遮蔽
uniform float uDepth;     // 目地の深さ(m)
uniform float uSize;      // 板の一辺(m)。深さを uv の単位に直すのに使う
uniform float uScale;     // 一辺に並ぶ石の数
uniform float uSteps;     // 探す段の数(多いほど正確で重い)
uniform vec3 uStoneA;
uniform vec3 uStoneB;
uniform vec3 uGroutColor;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec2 vUv;
varying vec3 vPosW;
varying vec3 vNormalW;
varying vec3 vTangentW;
varying vec3 vBitangentW;
varying float vDepth;

float hash21(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

// 値ノイズ(石の表面の細かい凹凸)
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}

// 石畳の高さ: 1 = 石の頂、0 = 目地の底。id は石ごとの乱数
float stoneHeight(vec2 uv, out float id) {
  vec2 p = uv * uScale * vec2(1.0, 1.6);   // 横長の石
  float row = floor(p.y);
  p.x += 0.5 * mod(row, 2.0);               // 段ごとに半分ずらす
  vec2 cell = floor(p);
  id = hash21(cell);
  vec2 f = fract(p) - 0.5;
  vec2 hs = vec2(0.485, 0.47) - 0.025 * id;  // 石ごとに少し大きさを変える
  float r = 0.16;
  vec2 q = abs(f) - hs + r;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;   // 角丸の四角の距離(内側が負)
  float dome = smoothstep(0.0, 0.17, -d);                       // 縁の丸み
  float grain = vnoise(p * 7.0 + id * 13.0);                    // 表面の細かい凹凸
  return dome * (0.74 + 0.16 * id + 0.1 * grain);
}
float stoneHeight(vec2 uv) {
  float id;
  return stoneHeight(uv, id);
}

void main() {
  vec3 N0 = normalize(vNormalW);
  vec3 T = normalize(vTangentW);
  vec3 B = normalize(vBitangentW);
  vec3 V = normalize(cameraPosition - vPosW);
  vec3 Vt = vec3(dot(V, T), dot(V, B), dot(V, N0));   // 接空間の視線(カメラへ向かう)
  float depthUv = uDepth / uSize;                     // 深さを uv の単位に

  vec2 uv = vUv;
  if (uPomOn > 0.5) {
    // 視線を板の中へ伸ばし、「潜った深さ」が「その点の目地の深さ(1 − 高さ)」を超える所を段で探す
    float n = clamp(uSteps, 1.0, 64.0);
    float layer = 1.0 / n;
    vec2 stepUv = -Vt.xy / max(Vt.z, 0.08) * depthUv * layer;
    float cur = 0.0;
    float dmap = 1.0 - stoneHeight(uv);
    for (int i = 0; i < 64; i++) {
      if (float(i) >= n || cur >= dmap) break;
      uv += stepUv;
      cur += layer;
      dmap = 1.0 - stoneHeight(uv);
    }
    // 最後の 2 段の間を直線で補間して段差を消す
    vec2 prevUv = uv - stepUv;
    float after = dmap - cur;
    float before = (1.0 - stoneHeight(prevUv)) - (cur - layer);
    float w = after / (after - before + 1e-5);
    uv = mix(uv, prevUv, clamp(w, 0.0, 1.0));
  }

  // 高さの傾きから法線を作る(off でも同じ。off は位置をずらさない)
  float id;
  float h = stoneHeight(uv, id);
  float e = 0.5 / (uScale * 32.0);
  float hx = stoneHeight(uv + vec2(e, 0.0)) - stoneHeight(uv - vec2(e, 0.0));
  float hy = stoneHeight(uv + vec2(0.0, e)) - stoneHeight(uv - vec2(0.0, e));
  vec3 nt = normalize(vec3(-hx * depthUv / (2.0 * e), -hy * depthUv / (2.0 * e), 1.0));
  vec3 N = normalize(T * nt.x + B * nt.y + N0 * nt.z);

  vec3 stone = mix(uStoneA, uStoneB, id);
  vec3 albedo = mix(uGroutColor, stone, smoothstep(0.02, 0.25, h));
  float cavity = mix(0.6, 1.0, h);                   // 目地の奥ほど暗い

  vec3 H = normalize(uLightDir + V);
  float ndl = max(dot(N, uLightDir), 0.0);
  float spec = pow(max(dot(N, H), 0.0), 40.0) * 0.12 * ndl * h;
  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 col = albedo * cavity * (ambient + uLightColor * ndl) / 3.14159265 + uLightColor * spec;

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
