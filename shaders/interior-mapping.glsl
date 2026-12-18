// インテリアマッピング
// 窓の矩形から視線を部屋の箱(幅・高さ・奥行き uDepth)に飛ばし、
// 奥の壁・床・天井・側壁のどれに当たるかで色を決める。家具は奥の壁の絵。
// uOn = 0 では平らに光る窓(比較用)。Three.js の ShaderMaterial 用。

//== vertex ==
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vDepth;

void main() {
  vUv = uv;
  vec3 pos = position;
  vec3 nrm = normal;
  vec4 world = modelMatrix * vec4(pos, 1.0);
  vWorld = world.xyz;
  vNormal = normalize(mat3(modelMatrix) * nrm);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}

//== fragment ==

uniform float uTime;
uniform float uLoop;
uniform float uOn;
uniform float uDepth;  // 部屋の奥行き(m)
uniform float uLit;  // 点灯している窓の割合
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vDepth;
const float TAU = 6.28318530718;
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 345.45));
  p += dot(p, p + 34.345);
  return fract(p.x * p.y);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + vec2(11.7, 5.3);
    a *= 0.5;
  }
  return v;
}
// 拡散+半球環境光+霧。albedo は線形色
vec3 shade(vec3 albedo, vec3 n) {
  float ndl = max(dot(n, uLightDir), 0.0);
  vec3 amb = mix(uGroundColor, uSkyColor, n.y * 0.5 + 0.5);
  return albedo * (uLightColor * ndl * 0.52 + amb * 0.75);
}
vec3 applyFog(vec3 col) {
  float f = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  return mix(col, uFogColor, f * f);
}

uniform float uCols;
float rectMask(vec2 p, vec2 c, vec2 halfSize) {
  vec2 d = abs(p - c) - halfSize;
  return 1.0 - smoothstep(-0.012, 0.012, max(d.x, d.y));
}
void main() {
  float phase = uTime / uLoop * TAU;
  vec3 n = normalize(vNormal);
  vec2 grid = vec2(uCols, 4.0);
  vec2 cell = floor(vUv * grid);
  vec2 cuv = fract(vUv * grid);
  float rnd = hash21(cell + 3.7);
  float litRoom = step(1.0 - uLit, rnd);
  // 外壁: コンクリートのパネル+汚れ
  vec3 wall = mix(vec3(0.16, 0.15, 0.14), vec3(0.23, 0.21, 0.19), fbm(vWorld.xy * 2.2 + vWorld.z));
  wall *= 0.85 + 0.3 * vnoise(vWorld.xy * 24.0 + vWorld.z * 9.0);
  wall *= 0.92 + 0.08 * sin(vUv.y * 4.0 * TAU);
  vec3 albedo = wall;
  // 窓の矩形(セル内)
  vec2 winC = vec2(0.5, 0.52);
  vec2 winH = vec2(0.31, 0.36);
  float inWin = rectMask(cuv, winC, winH);
  float frame = rectMask(cuv, winC, winH + 0.035) - inWin;
  albedo = mix(albedo, vec3(0.05, 0.05, 0.055), clamp(frame, 0.0, 1.0));
  if (inWin > 0.001) {
    // 窓の中の座標(m): 横 -0.36..0.36、縦 -0.42..0.42
    vec2 p = (cuv - winC) / winH * vec2(0.36, 0.42);
    // 視線を接線空間へ
    vec3 viewDir = normalize(cameraPosition - vWorld);
    vec3 tang = normalize(cross(vec3(0.0, 1.0, 0.0), n));
    vec3 bitan = cross(n, tang);
    float vn = max(dot(viewDir, n), 0.12);
    vec3 ray = vec3(-dot(viewDir, tang) / vn, -dot(viewDir, bitan) / vn, -1.0);
    // 箱の内壁との交差(奥・左右・上下)
    float tBack = uDepth;
    float tSide = ray.x > 0.001 ? (0.36 - p.x) / ray.x : (ray.x < -0.001 ? (-0.36 - p.x) / ray.x : 1e5);
    float tVert = ray.y > 0.001 ? (0.42 - p.y) / ray.y : (ray.y < -0.001 ? (-0.42 - p.y) / ray.y : 1e5);
    float tHit = min(tBack, min(tSide, tVert));
    vec2 hit = p + ray.xy * tHit;
    // 部屋の色(部屋ごとに変える)
    vec3 roomWall = mix(vec3(0.30, 0.22, 0.14), vec3(0.20, 0.26, 0.33), step(0.5, hash21(cell + 9.1)));
    vec3 room = roomWall * (0.75 + 0.25 * (hit.y + 0.42));
    if (tHit >= tBack - 0.001) {
      // 奥の壁: 部屋ごとに左右反転・家具の種類・色・位置・人影を変える
      float r1 = hash21(cell + 11.3), r2 = hash21(cell + 23.9), r3 = hash21(cell + 41.7), r4 = hash21(cell + 57.1);
      vec2 q = vec2(hit.x * (r1 > 0.5 ? 1.0 : -1.0), hit.y);
      room *= q.y < -0.22 + r2 * 0.1 ? 0.7 : 1.0; // 腰壁
      if (r2 < 0.55) {
        // 本棚
        float shelf = rectMask(q, vec2(-0.20 + r3 * 0.06, 0.02 + r4 * 0.10), vec2(0.10 + r3 * 0.05, 0.16 + r1 * 0.08));
        room = mix(room, vec3(0.16, 0.11, 0.07), shelf * 0.9);
        float books = shelf * step(0.35, hash21(floor(q * vec2(40.0, 14.0)) + cell));
        vec3 bookCol = mix(vec3(0.50, 0.20, 0.14), vec3(0.16, 0.34, 0.40), hash21(floor(q * vec2(40.0, 5.0)) + cell));
        room = mix(room, bookCol, books * 0.75);
      } else {
        // 掛けた絵(空と丘)
        vec2 pc = vec2(-0.14 + r3 * 0.12, 0.14);
        vec2 ph = vec2(0.09 + r4 * 0.05, 0.07 + r1 * 0.04);
        room = mix(room, vec3(0.30, 0.22, 0.10), rectMask(q, pc, ph + 0.016));
        vec3 art = mix(vec3(0.75, 0.46, 0.30), vec3(0.28, 0.48, 0.72), clamp((q.y - pc.y) / ph.y * 0.5 + 0.5, 0.0, 1.0));
        art = q.y - pc.y < -0.02 + 0.03 * sin(q.x * 38.0 + r3 * 20.0) ? vec3(0.12, 0.24, 0.14) : art;
        room = mix(room, art, rectMask(q, pc, ph));
      }
      // 灯り: 電球色か青白、高さも部屋ごと
      vec3 lampCol = mix(vec3(1.0, 0.72, 0.38), vec3(0.55, 0.74, 1.0), step(0.78, r4));
      vec2 lampC = vec2(0.14 + r2 * 0.12, -0.04 + r3 * 0.20);
      room += lampCol * exp(-pow(length(q - lampC) / 0.17, 2.0)) * 1.25;
      room = mix(room, lampCol * 1.05, rectMask(q, lampC + vec2(0.0, 0.05), vec2(0.035 + r1 * 0.035, 0.03 + r2 * 0.025)));
      room = mix(room, vec3(0.08, 0.06, 0.05), rectMask(q, vec2(lampC.x, lampC.y - 0.12), vec2(0.008, 0.11)));
      // ソファかベッド
      if (r4 < 0.7) {
        vec3 cloth = mix(vec3(0.42, 0.14, 0.12), vec3(0.14, 0.24, 0.38), step(0.4, r3));
        cloth = mix(cloth, vec3(0.34, 0.32, 0.16), step(0.75, r3));
        float sofaX = (r1 - 0.5) * 0.14;
        room = mix(room, cloth * 0.7, rectMask(q, vec2(sofaX, -0.24), vec2(0.13 + r2 * 0.07, 0.08)));
        room = mix(room, cloth, rectMask(q, vec2(sofaX, -0.33), vec2(0.16 + r2 * 0.07, 0.05)));
      }
      // 観葉植物
      if (r1 > 0.45) {
        vec2 pp = q - vec2(-0.27 + r4 * 0.05, -0.26);
        float leaf = length(pp * vec2(1.3, 0.9)) - 0.075 - 0.018 * sin(atan(pp.y, pp.x) * 9.0 + r2 * 30.0);
        room = mix(room, vec3(0.07, 0.19, 0.07), 1.0 - smoothstep(-0.008, 0.008, leaf));
        room = mix(room, vec3(0.45, 0.22, 0.12), rectMask(q, vec2(-0.27 + r4 * 0.05, -0.37), vec2(0.035, 0.04)));
      }
      // 人影
      if (r3 > 0.72) {
        float px0 = (r2 - 0.5) * 0.34;
        float head = 1.0 - smoothstep(-0.006, 0.006, length(q - vec2(px0, -0.02)) - 0.05);
        float body = 1.0 - smoothstep(-0.006, 0.006, length((q - vec2(px0, -0.22)) * vec2(1.0, 0.55)) - 0.08);
        room = mix(room, vec3(0.035, 0.03, 0.035), max(head, body) * 0.92);
      }
      // テレビのちらつき(部屋の一部)
      float tv = rectMask(q, vec2(-0.05, -0.16), vec2(0.11, 0.07)) * step(0.82, hash21(cell + 5.3));
      room += vec3(0.45, 0.62, 0.95) * tv * (0.7 + 0.5 * sin(phase * 6.0 + rnd * 40.0));
    } else if (tHit >= tVert - 0.001) {
      room = ray.y < 0.0 ? vec3(0.24, 0.17, 0.11) : vec3(0.50, 0.47, 0.42); // 床 / 天井
      room *= 0.7 + 0.3 * (tHit / uDepth);
    } else {
      room = roomWall * 0.62; // 側壁
    }
    // カーテン(左右の帯)
    float curtain = smoothstep(0.24, 0.34, abs(p.x)) * (0.6 + 0.4 * sin(p.x * 90.0));
    room = mix(room, vec3(0.36, 0.20, 0.18), curtain * step(0.45, hash21(cell + 7.7)) * 0.8);
    // 消灯した部屋は暗いガラス
    vec3 darkGlass = vec3(0.05, 0.07, 0.10);
    vec3 winCol = mix(darkGlass, room, litRoom);
    // ガラスの反射
    float fres = pow(1.0 - vn, 3.0);
    winCol += vec3(0.45, 0.55, 0.68) * fres * 0.55;
    winCol += vec3(0.9, 0.95, 1.0) * exp(-pow((cuv.x + cuv.y - 1.15) / 0.08, 2.0)) * 0.12;
    // 比較用 off: 平らに光る窓
    vec3 flatWin = mix(darkGlass, vec3(0.85, 0.62, 0.34), litRoom);
    winCol = mix(flatWin, winCol, uOn);
    albedo = mix(albedo, winCol, inWin);
  }
  vec3 col = shade(albedo, n);
  // 点灯した窓は自ら光る分を足す(夕方の明暗)
  col += albedo * inWin * litRoom * 0.30;
  gl_FragColor = vec4(applyFog(col), 1.0);
}
