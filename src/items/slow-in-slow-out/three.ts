// ゆっくり始まりゆっくり止まる(Three.js)
// 同じ距離・同じ時間の往復で、進み具合 u(0..1)の付け方だけを 3 種に変える。
//   等速           : u            速さはずっと同じ(最高速度は平均と同じ)
//   イーズイン     : u²           出だしは遅く、到着の瞬間に最高速度(平均の 2 倍)
//   イーズイン・アウト: u²(3-2u)  両端で速さ 0、中間で最高速度(平均の 1.5 倍)
// どれも u=0 で 0、u=1 で 1 になるので、両端には同時に着く。違うのは途中だけ。

/** 進み具合の付け方。下のレーンからこの順に並べる */
export type EaseKind = "linear" | "ease-in" | "ease-in-out";
export const EASE_KINDS: EaseKind[] = ["linear", "ease-in", "ease-in-out"];

/** ループの長さ(秒)。左端で静止 → 往路 → 右端で静止 → 復路 */
export const LOOP_SECONDS = 6;
/** 片道にかける秒数 */
export const LEG_SECONDS = 2;
/** 端で止まっている秒数(左右とも。左はループの頭と尻に半分ずつ分かれる) */
export const HOLD_SECONDS = 1;
/** 移動の半分の幅。x は -HALF_TRAVEL から +HALF_TRAVEL まで動く(距離 3.6) */
export const HALF_TRAVEL = 1.8;

/** 進み具合 u(0..1)を付け替える */
export function easeValue(kind: EaseKind, u: number): number {
  const v = Math.min(1, Math.max(0, u));
  switch (kind) {
    case "linear":
      return v;
    case "ease-in":
      return v * v;
    case "ease-in-out":
      return v * v * (3 - 2 * v);
  }
}

/** その付け方での最高速度(単位/s)。平均速度 3.6 / 2 = 1.8 に対する倍率で決まる */
export function maxSpeed(kind: EaseKind): number {
  const average = (2 * HALF_TRAVEL) / LEG_SECONDS; // 1.8
  switch (kind) {
    case "linear":
      return average; // 傾きは常に 1
    case "ease-in":
      return average * 2; // 傾き 2u は u=1 で 2
    case "ease-in-out":
      return average * 1.5; // 傾き 6u(1-u) は u=0.5 で 1.5
  }
}

export type LegPhase = {
  /** 区間の中の進み具合(静止中は、その端の値 0 か 1) */
  u: number;
  /** 復路なら true */
  returning: boolean;
  /** 端で止まっている間なら true */
  holding: boolean;
};

/** 時刻 t(秒)がループのどの区間にいるか。頭と尻で絵が一致する */
export function legPhase(t: number): LegPhase {
  const x = ((t % LOOP_SECONDS) + LOOP_SECONDS) % LOOP_SECONDS;
  const halfHold = HOLD_SECONDS / 2; // 0.5
  if (x < halfHold) return { u: 0, returning: false, holding: true };
  if (x < halfHold + LEG_SECONDS)
    return { u: (x - halfHold) / LEG_SECONDS, returning: false, holding: false };
  if (x < halfHold + LEG_SECONDS + HOLD_SECONDS)
    return { u: 1, returning: false, holding: true };
  if (x < halfHold + 2 * LEG_SECONDS + HOLD_SECONDS)
    return {
      u: (x - halfHold - LEG_SECONDS - HOLD_SECONDS) / LEG_SECONDS,
      returning: true,
      holding: false,
    };
  return { u: 0, returning: true, holding: true };
}

/**
 * 時刻 t の進み具合(0 が左端、1 が右端)。
 * on が false の比較状態では、どのレーンも等速にそろえる。
 * 復路では同じ式を逆向きに使うので、イーズインは両端とも
 * 「ゆっくり離れて、速く着く」動きになる。
 */
export function progressAt(t: number, kind: EaseKind, on: boolean): number {
  const phase = legPhase(t);
  const eased = easeValue(on ? kind : "linear", phase.u);
  return phase.returning && !phase.holding ? 1 - eased : eased;
}

/** 時刻 t の x 座標(-1.8 .. 1.8) */
export function xAt(t: number, kind: EaseKind, on: boolean): number {
  return -HALF_TRAVEL + 2 * HALF_TRAVEL * progressAt(t, kind, on);
}
