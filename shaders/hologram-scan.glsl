// ホログラム(走査線とフレネルとちらつき)
// 3 つを足して光の量にし、加算で重ねる: ① 高さ(ワールドの y)で決まる細い縞 ② 輪郭ほど強いフレネル (1 − |N·V|)^p
// ③ 下から上へ通り過ぎる明るい走査の帯。全体の明るさは時刻 t のコマ番号から作った乱数で小さくちらつかせ、
// ときどき薄い帯の頂点を横へずらして映像の乱れを出す。乱数は t だけで決まるので、同じ時刻は同じ絵になる。
// Three.js の ShaderMaterial 用(加算の合成・深度を書かない設定はデモ側で行う)。
// 光と霧(uLight*・uSky/GroundColor・uFog*)は舞台と共通の値を渡す(ホログラムを切ったときの不透明な絵で使う)。

//== common ==
uniform float uTime;   // 秒
uniform float uHolo;   // 比較用: 0 = 不透明 / 1 = ホログラム

float hash11(float n) {
  return fract(sin(n * 127.1 + 311.7) * 43758.5453);
}

//== vertex ==
varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDepth;

void main() {
  vec3 p = position;
  vec4 w0 = modelMatrix * vec4(p, 1.0);
  // 映像の乱れ: 1/8 秒ごとに抽選し、当たったコマだけ、高さで区切った一部の帯を横へずらす
  float frame = floor(uTime * 8.0);
  float on = step(0.82, hash11(frame));
  float band = step(0.7, hash11(floor(w0.y * 14.0) + frame * 7.0));
  p.x += (hash11(frame + 3.0) - 0.5) * 0.12 * on * band * uHolo;

  vec4 world = modelMatrix * vec4(p, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uLoop;          // ループ秒数(走査の帯はこの秒数で 2 回通る)
uniform float uLineDensity;   // 1 単位の高さあたりの縞の本数
uniform float uFresnelPower;  // 輪郭の光の鋭さ
uniform float uFlicker;       // ちらつきの強さ(0..1)
uniform vec2 uHeight;         // 走査の帯が通る高さの範囲(下端・上端)
uniform vec3 uHoloColor;
uniform vec3 uBaseColor;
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
  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);

  if (uHolo < 0.5) {
    // 不透明のふつうの陰影(比較の off)
    float ndl = max(dot(N, uLightDir), 0.0);
    vec3 H = normalize(uLightDir + V);
    float spec = pow(max(dot(N, H), 0.0), 48.0) * 0.25 * ndl;
    vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
    vec3 col = uBaseColor * (ambient + uLightColor * ndl) / 3.14159265 + uLightColor * spec;
    gl_FragColor = vec4(mix(col, uFogColor, fog), 1.0);
    return;
  }

  float t = uTime / uLoop;
  // ① 高さの縞(ゆっくり上へ流れる)
  float s = 0.5 + 0.5 * sin(6.28318530718 * (vPosW.y * uLineDensity - t * 6.0));
  float lines = smoothstep(0.35, 0.75, s);
  // ② フレネル(両面を描くので |N·V| を使う)
  float fres = pow(1.0 - abs(dot(N, V)), max(uFresnelPower, 0.01));
  // ③ 下から上へ通る走査の帯(ループで 2 回)
  float yScan = mix(uHeight.x, uHeight.y, fract(t * 2.0));
  float sweep = exp(-pow((vPosW.y - yScan) / 0.05, 2.0));
  // ちらつき: 1/12 秒ごとのコマ番号から決まる明るさの揺れ
  float flick = 1.0 - uFlicker * hash11(floor(uTime * 12.0) + 17.0);

  float glow = (0.12 + 0.45 * lines + 1.3 * fres + 1.6 * sweep) * flick;
  vec3 col = uHoloColor * glow * (1.0 - fog);   // 加算なので、霧は暗くする向きでかける
  gl_FragColor = vec4(col, 1.0);
}
