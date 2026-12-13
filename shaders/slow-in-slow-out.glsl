// ゆっくり始まりゆっくり止まるを頂点シェーダーで再現する(GLSL)
// 球 3 つのインスタンス番号をレーンとし、下から等速・イーズイン・イーズイン・アウトの
// 進み具合で横へずらす。距離も片道の時間も同じなので、両端には同時に着き、途中だけ離れる。
// 時刻の割り振りはデモと同じ: 左端で静止 → 往路 → 右端で静止 → 復路(ループ 6 秒)。
// 移動の幅は最小の舞台に合わせてデモの半分(±0.9)にしてある。
// @harness geometry=sphere radius=0.16 instances=3

//== vertex ==
uniform float uTime;         // 秒
uniform float uLoop;         // @default 6
uniform float uHalfTravel;   // @default 0.9
uniform float uLaneSpacing;  // @default 0.45

varying vec3 vNormalW;
varying vec3 vColor;

// 進み具合 u(0..1)の付け替え。レーン 0 等速・1 イーズイン・2 イーズイン・アウト
float easeValue(int lane, float u) {
  if (lane == 1) return u * u;
  if (lane == 2) return u * u * (3.0 - 2.0 * u);
  return u;
}

// 時刻 t の進み具合(0 が左端、1 が右端)。復路では同じ式を逆向きに使う
float progressAt(float t, int lane) {
  float x = mod(t, uLoop);
  float halfHold = uLoop / 12.0;  // 左端の静止はループの頭と尻に半分ずつ
  float leg = uLoop / 3.0;        // 片道
  float hold = uLoop / 6.0;       // 右端の静止
  if (x < halfHold) return 0.0;
  if (x < halfHold + leg) return easeValue(lane, (x - halfHold) / leg);
  if (x < halfHold + leg + hold) return 1.0;
  if (x < halfHold + 2.0 * leg + hold)
    return 1.0 - easeValue(lane, (x - halfHold - leg - hold) / leg);
  return 0.0;
}

void main() {
  int lane = 0;
#ifdef USE_INSTANCING
  lane = gl_InstanceID;
#endif
  float p = progressAt(uTime, lane);
  vec3 pos = position;
  pos.x += mix(-uHalfTravel, uHalfTravel, p);
  pos.y += (float(lane) - 1.0) * uLaneSpacing;

  vColor = lane == 2 ? vec3(1.0, 0.62, 0.3)
         : lane == 1 ? vec3(0.5, 0.53, 0.57)
                     : vec3(0.85, 0.82, 0.76);
  vec4 world = modelMatrix * vec4(pos, 1.0);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * world;
}

//== fragment ==
varying vec3 vNormalW;
varying vec3 vColor;

void main() {
  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float ndl = max(dot(normalize(vNormalW), L), 0.0);
  vec3 col = vColor * (0.18 + 0.82 * ndl);
  gl_FragColor = vec4(col, 1.0);
}
