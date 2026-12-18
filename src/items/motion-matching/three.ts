// モーションマッチング(Three.js)
// 楕円軌跡を 8 秒で 1 周。on は向き・歩幅・速度が連続に合い、off は向きが 4 方向に量子化されて足が滑る。
export const LOOP = 8;

export type MatchState = {
  x: number; z: number;       // 位置
  heading: number;            // 向き(度)
  speed: number;              // 速度 m/s
  stride: number;             // 歩幅の振れ(度)
  phase: number;              // 歩行位相 0..1
  bob: number;
  slide: number;              // 足の滑り量(相対)
  lean: number;               // 曲がる方向への傾き(度)
};

export function stateAt(t: number, on: boolean): MatchState {
  const a = 2 * Math.PI * (((t % LOOP) + LOOP) % LOOP) / LOOP;
  const x = Math.cos(a) * 1.55;
  const z = Math.sin(a) * 0.85;
  // 接線方向の速度
  const vx = -Math.sin(a) * 1.55 * (2 * Math.PI / LOOP);
  const vz = Math.cos(a) * 0.85 * (2 * Math.PI / LOOP);
  const speed = Math.hypot(vx, vz);
  let heading = Math.atan2(vx, vz) * 180 / Math.PI;
  if (!on) heading = Math.round(heading / 90) * 90;
  // 歩行位相: 速度に比例した歩数(on)/固定歩数(off=滑る)
  const steps = on ? speed * 1.55 : 1.15;
  const phase = ((t * steps / 2) % 1 + 1) % 1;
  const stride = on ? 16 + speed * 17 : 26;
  const slide = on ? Math.abs(speed - steps / 1.55) : Math.abs(speed - 1.15 / 1.55);
  return {
    x, z, heading, speed, stride, phase,
    bob: 0.05 * Math.abs(Math.cos(phase * 2 * Math.PI)) - 0.02,
    slide,
    lean: on ? 7 * Math.sin(a) : 0,
  };
}

/** 予測軌跡の点(0.25 秒刻みで先 1 秒) */
export function trajectoryAt(t: number): { x: number; z: number }[] {
  const pts: { x: number; z: number }[] = [];
  for (let i = 1; i <= 4; i++) {
    const a = 2 * Math.PI * ((((t + i * 0.25) % LOOP) + LOOP) % LOOP) / LOOP;
    pts.push({ x: Math.cos(a) * 1.55, z: Math.sin(a) * 0.85 });
  }
  return pts;
}
