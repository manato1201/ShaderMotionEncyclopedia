// 手持ちの揺れ(Three.js)
// カメラの位置・向き・傾き(ロール)に、低い周波数のノイズを少しずつ足す。乱数は固定シードの格子のハッシュなので、t だけで決まる。
// ノイズの格子を「ループの長さで一周する」ように折り返すと、ループの頭と尻がつながる(周期的なノイズ)。
import * as THREE from "three";

/** 整数格子のハッシュ(0..1) */
function hash(i: number, seed: number): number {
  let h = Math.imul((i | 0) ^ Math.imul(seed | 0, 0x9e3779b1), 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** 周期 period(整数)で繰り返す 1 次元の値ノイズ(-1..1) */
export function loopNoise(x: number, period: number, seed: number): number {
  const i = Math.floor(x),
    f = x - i;
  const u = f * f * (3 - 2 * f);
  const a = hash(((i % period) + period) % period, seed);
  const b = hash((((i + 1) % period) + period) % period, seed);
  return (a + (b - a) * u) * 2 - 1;
}

/** 3 オクターブの周期的な fBm(-1..1 付近)。周波数を 2 倍にしても周期は整数のまま */
export function loopFbm(x: number, period: number, seed: number): number {
  let v = 0,
    a = 0.5,
    f = 1,
    n = 0;
  for (let o = 0; o < 3; o++) {
    v += a * loopNoise(x * f, period * f, seed + o * 31);
    n += a;
    a *= 0.5;
    f *= 2;
  }
  return v / n;
}

export type Handheld = {
  /** ループの秒数(freq × loop が整数になるようにする) */
  loop: number;
  /** いちばん低いノイズの周波数(Hz) */
  freq: number;
  seed: number;
  /** 位置の揺れの大きさ(m) */
  position: THREE.Vector3;
  /** 向きの揺れの大きさ(度): 左右(yaw)・上下(pitch)・傾き(roll) */
  yaw: number;
  pitch: number;
  roll: number;
  /** 呼吸のような上下のゆっくりした揺れ(m)と周期(秒) */
  breath: number;
  breathPeriod: number;
};

export type Shake = {
  offset: THREE.Vector3;
  yaw: number;
  pitch: number;
  roll: number;
};

/** 時刻 t の揺れ(位置のずれと、向きのずれ・ラジアン) */
export function handheldShake(h: Handheld, t: number): Shake {
  const x = t * h.freq,
    P = Math.round(h.loop * h.freq);
  const n = (k: number) => loopFbm(x, P, h.seed + k * 101);
  const breath = h.breath * Math.sin((2 * Math.PI * t) / h.breathPeriod);
  const d = THREE.MathUtils.degToRad;
  return {
    offset: new THREE.Vector3(
      h.position.x * n(0),
      h.position.y * n(1) + breath,
      h.position.z * n(2),
    ),
    yaw: d(h.yaw) * n(3),
    pitch: d(h.pitch) * n(4),
    roll: d(h.roll) * n(5),
  };
}

/** 三脚の位置 base から、揺れを足したカメラの位置・見る点・上向き(ロール)を決める。amount = 0 で三脚 */
export function applyHandheld(
  camera: THREE.PerspectiveCamera,
  target: THREE.Vector3,
  base: { position: THREE.Vector3; target: THREE.Vector3 },
  h: Handheld,
  t: number,
  amount = 1,
): Shake {
  const s = handheldShake(h, t);
  const forward = base.target.clone().sub(base.position);
  const dist = forward.length();
  forward.normalize();
  const right = new THREE.Vector3()
    .crossVectors(forward, new THREE.Vector3(0, 1, 0))
    .normalize();
  // 向きの揺れ: 視線を左右(世界の上向き軸)と上下(カメラの右軸)に回す
  const dir = forward
    .clone()
    .applyAxisAngle(new THREE.Vector3(0, 1, 0), s.yaw * amount)
    .applyAxisAngle(right, s.pitch * amount);
  camera.position.copy(base.position).addScaledVector(s.offset, amount);
  target.copy(camera.position).addScaledVector(dir, dist);
  // 傾き: 上向きを視線のまわりに回す(lookAt がこの上向きを使う)
  camera.up.set(0, 1, 0).applyAxisAngle(dir, s.roll * amount);
  camera.lookAt(target);
  return s;
}
