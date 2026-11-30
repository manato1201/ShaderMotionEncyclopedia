// つぶれと伸び(Three.js)
// 弾む球の形を、速さと接地で変える。体積を保つため、縦の倍率 sy に対して横は 1 / √sy にする(sx · sy · sz = 1)。
//   空中: sy = 1 + k · |vy| / vmax(速いほど縦に伸びる。地面の近くと頂点では 1 に戻す)
//   接地: sy = 1 − q · sin(π · w)(w は接地の間の 0..1。底は地面に付けたまま)
// 時間 t だけで高さと形が決まる。
export type Bounce = {
  radius: number;
  /** 弾む高さ(球の底が上がる高さ) */
  height: number;
  /** 空中にいる時間と、地面に付いている時間(秒) */
  air: number;
  contact: number;
  /** 伸びの強さ k と、つぶれの深さ q */
  stretch: number;
  squash: number;
};

export type Pose = { y: number; sy: number; sxz: number };

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** 時刻 t の球の中心の高さと倍率。deform = false なら形は変えない */
export function bouncePose(t: number, b: Bounce, deform: boolean): Pose {
  const period = b.air + b.contact;
  const x = ((t % period) + period) % period;
  if (x < b.air) {
    const u = x / b.air;
    const y = b.radius + b.height * 4 * u * (1 - u); // 放物線
    const vy = (b.height * 4 * (1 - 2 * u)) / b.air; // その速さ
    const vmax = (b.height * 4) / b.air;
    // 離れる瞬間と着く瞬間は伸びを 1 に戻して、接地のつぶれへ形をつなぐ
    const ramp = smooth(0, 0.1, u) * (1 - smooth(0.9, 1, u));
    const sy = deform ? 1 + b.stretch * (Math.abs(vy) / vmax) * ramp : 1;
    return { y, sy, sxz: 1 / Math.sqrt(sy) };
  }
  const w = (x - b.air) / b.contact;
  const sy = deform ? 1 - b.squash * Math.sin(Math.PI * w) : 1;
  return { y: b.radius * sy, sy, sxz: 1 / Math.sqrt(sy) }; // 底は地面に付けたまま
}
