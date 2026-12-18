// ソフトボディ(Three.js)
// 4 秒に 2 回の落下・反発。着地で潰れ(体積保存)、減衰振動で震えながら戻る。
export const LOOP = 4;

export type SoftState = {
  height: number;   // 床からの高さ(m)
  squash: number;   // 潰れ量 0..0.52(+は潰れ、−は伸び)
  phase: number;    // 跳ねの位相 0..1
};

export function stateAt(t: number, on: boolean): SoftState {
  const ph = (((t % 2) + 2) % 2) / 2;      // 2 秒で 1 回の跳ね
  const bounce = Math.abs(Math.sin(ph * Math.PI));
  const impact = Math.pow(1 - bounce, 3);
  const wobble = Math.sin(ph * Math.PI * 8) * Math.exp(-3 * ph) * 0.12;
  return {
    height: bounce * 0.85,
    squash: on ? impact * 0.52 + wobble : 0,
    phase: ph,
  };
}

/** 高さ割合 h(0=底,1=上)での局所的な潰れ。上の面ほど遅れて弱く効く */
export function localSquash(squash: number, h: number): number {
  return squash * (1.15 - h * 0.45);
}
