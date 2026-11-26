/* 数学の小道具(自作)。デモは「時間 t だけで絵が決まる」ように、ここの関数と固定シードの乱数だけを使う。 */

export const TAU = Math.PI * 2;

export const clamp = (x: number, a = 0, b = 1): number =>
  Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number): number =>
  a + (b - a) * t;
export const invLerp = (a: number, b: number, x: number): number =>
  b === a ? 0 : (x - a) / (b - a);
export const remap = (
  x: number,
  a: number,
  b: number,
  c: number,
  d: number,
): number => lerp(c, d, clamp(invLerp(a, b, x)));
export const fract = (x: number): number => x - Math.floor(x);
/** 負にならない剰余 */
export const mod = (x: number, m: number): number => ((x % m) + m) % m;
export const smoothstep = (a: number, b: number, x: number): number => {
  const t = clamp(invLerp(a, b, x));
  return t * t * (3 - 2 * t);
};
export const deg = (rad: number): number => (rad * 180) / Math.PI;
export const rad = (d: number): number => (d * Math.PI) / 180;

/* ---- イージング(0..1 → 0..1) ---- */
export type Ease = (t: number) => number;
export const ease = {
  linear: ((t) => t) as Ease,
  inQuad: ((t) => t * t) as Ease,
  outQuad: ((t) => 1 - (1 - t) * (1 - t)) as Ease,
  inOutQuad: ((t) =>
    t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2) as Ease,
  inCubic: ((t) => t * t * t) as Ease,
  outCubic: ((t) => 1 - Math.pow(1 - t, 3)) as Ease,
  inOutCubic: ((t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) as Ease,
  inOutSine: ((t) => -(Math.cos(Math.PI * t) - 1) / 2) as Ease,
  outBack: ((t) => {
    const c1 = 1.70158,
      c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }) as Ease,
};

/** CSS と同じ意味の 3 次ベジェ(x1,y1,x2,y2)。x から y を二分法+ニュートン法で求める */
export function cubicBezier(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): Ease {
  const cx = 3 * x1,
    bx = 3 * (x2 - x1) - cx,
    ax = 1 - cx - bx;
  const cy = 3 * y1,
    by = 3 * (y2 - y1) - cy,
    ay = 1 - cy - by;
  const sx = (s: number) => ((ax * s + bx) * s + cx) * s;
  const sy = (s: number) => ((ay * s + by) * s + cy) * s;
  const dsx = (s: number) => (3 * ax * s + 2 * bx) * s + cx;
  return (x: number) => {
    x = clamp(x);
    let s = x;
    for (let i = 0; i < 6; i++) {
      const e = sx(s) - x,
        d = dsx(s);
      if (Math.abs(e) < 1e-6) return sy(s);
      if (Math.abs(d) < 1e-6) break;
      s -= e / d;
    }
    let lo = 0,
      hi = 1;
    s = x;
    for (let i = 0; i < 24; i++) {
      const v = sx(s);
      if (Math.abs(v - x) < 1e-6) break;
      if (v < x) lo = s;
      else hi = s;
      s = (lo + hi) / 2;
    }
    return sy(s);
  };
}

/**
 * 減衰ばねの段階応答(0 から 1 へ)。解析解なので t だけで値が決まる。
 * freq: 固有振動数 [Hz]、damping: 減衰比(1 で行き過ぎなし、小さいほど揺れる)
 */
export function spring(t: number, freq = 2, damping = 0.4): number {
  if (t <= 0) return 0;
  const w = TAU * freq;
  if (damping >= 1) {
    return 1 - (1 + w * t) * Math.exp(-w * t);
  }
  const wd = w * Math.sqrt(1 - damping * damping);
  const e = Math.exp(-damping * w * t);
  return 1 - e * (Math.cos(wd * t) + ((damping * w) / wd) * Math.sin(wd * t));
}

/** キーフレーム: [時刻, 値, (この区間のイージング)] の並び。範囲外は端の値 */
export type Key = [time: number, value: number, easeIn?: Ease];
export function keyframes(keys: Key[]): (t: number) => number {
  const ks = [...keys].sort((a, b) => a[0] - b[0]);
  return (t: number) => {
    const first = ks[0],
      last = ks[ks.length - 1];
    if (!first || !last) return 0;
    if (t <= first[0]) return first[1];
    if (t >= last[0]) return last[1];
    for (let i = 1; i < ks.length; i++) {
      const b = ks[i]!,
        a = ks[i - 1]!;
      if (t <= b[0]) {
        const e = b[2] ?? ease.inOutCubic;
        return lerp(a[1], b[1], e(invLerp(a[0], b[0], t)));
      }
    }
    return last[1];
  };
}

/** 0→1→0 の往復(ループの中で行って戻る) */
export const pingpong = (u: number): number => 1 - Math.abs(1 - 2 * fract(u));

/* ---- 固定シードの乱数とノイズ ---- */
/** mulberry32。同じ seed なら同じ列 */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 整数格子のハッシュ(0..1) */
export function hash1(i: number, seed = 0): number {
  let h = Math.imul((i | 0) ^ Math.imul(seed | 0, 0x9e3779b1), 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** 1 次元の値ノイズ(滑らか、0..1) */
export function noise1(x: number, seed = 0): number {
  const i = Math.floor(x),
    f = x - i;
  const u = f * f * (3 - 2 * f);
  return lerp(hash1(i, seed), hash1(i + 1, seed), u);
}

/** 1 次元の fBm(0..1 付近) */
export function fbm1(x: number, seed = 0, octaves = 4): number {
  let v = 0,
    a = 0.5,
    f = 1,
    norm = 0;
  for (let o = 0; o < octaves; o++) {
    v += a * noise1(x * f, seed + o * 17);
    norm += a;
    a *= 0.5;
    f *= 2;
  }
  return v / norm;
}

/** ループ内の位置(0..1) */
export const phase = (t: number, loop: number): number => fract(t / loop);
