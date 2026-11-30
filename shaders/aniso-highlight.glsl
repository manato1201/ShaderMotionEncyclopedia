// 異方性の鏡面(Kajiya-Kay 型。ヘアラインの金属・髪)
// ふつうの鏡面は法線 N と中間ベクトル H の角度で光る(丸いハイライト)。
// Kajiya-Kay 型は「磨きの筋の向き」T と H の角度で光る。T と H が直交する所ほど明るく、
// 筋に直交する向きへハイライトが細長く伸びる。円盤の同心円の磨きなら、中心を通る光の帯になる。
// 筋の向き T は、Y 軸まわりの円周の向き (-z, 0, x) を頂点シェーダーで作る(旋盤で回した形ならどこでも同じ式)。
// Three.js の ShaderMaterial 用。position・normal・modelMatrix・viewMatrix・projectionMatrix・cameraPosition は Three.js が渡す。

//== vertex ==
varying vec3 vNormalW;
varying vec3 vTangentW;
varying vec3 vPosW;
varying vec3 vObjPos;
varying float vDepth;

void main() {
  vObjPos = position;
  vec3 t = vec3(-position.z, 0.0, position.x);   // 円周の向き(同心円の磨きの筋)
  if (dot(t, t) < 1e-8) t = vec3(1.0, 0.0, 0.0); // 軸の上は向きが決まらないので仮の向き
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vTangentW = normalize(mat3(modelMatrix) * t);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==
uniform float uAnisoOn;      // 比較用: 0 = 丸いハイライト(N·H)/ 1 = 筋の向きで伸ばす(T·H)
uniform float uShininess;    // 鏡面の鋭さ(両方の式で同じ指数を使う)
uniform float uSpecStrength; // 鏡面の明るさ
uniform float uShift;        // 筋の向きを法線の側へ傾ける量(帯の位置がずれる)
uniform float uHairline;     // 磨きの筋の濃さ(半径ごとの細かいむら)
uniform vec3 uBaseColor;
uniform vec3 uSpecColor;
uniform vec3 uLightDir;      // 光へ向かう向き(ワールド)
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

varying vec3 vNormalW;
varying vec3 vTangentW;
varying vec3 vPosW;
varying vec3 vObjPos;
varying float vDepth;

float hash11(float x) {
  return fract(sin(x * 127.1) * 43758.5453);
}

void main() {
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  vec3 L = uLightDir;
  vec3 H = normalize(L + V);
  float ndl = max(dot(N, L), 0.0);

  // 磨きの筋: 半径ごとに明るさと鏡面の強さが少しずつ違う(同心円の細い線)
  float r = length(vObjPos.xz);
  float line = mix(1.0, 0.75 + 0.5 * hash11(floor(r * 260.0)), uHairline);

  float spec;
  if (uAnisoOn > 0.5) {
    // Kajiya-Kay: sin(T, H)^p。T を法線の側へ少し傾けると帯の位置をずらせる
    vec3 T = normalize(vTangentW + N * uShift);
    float th = dot(T, H);
    float sinTH = sqrt(max(1.0 - th * th, 0.0));
    spec = pow(sinTH, uShininess) * smoothstep(0.0, 0.35, ndl);
  } else {
    spec = pow(max(dot(N, H), 0.0), uShininess) * smoothstep(0.0, 0.35, ndl);
  }

  vec3 ambient = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
  vec3 col = uBaseColor * line * (ambient + uLightColor * ndl) / 3.14159265;
  col += uSpecColor * uLightColor * spec * uSpecStrength * line * 0.3;

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, 1.0);
}
