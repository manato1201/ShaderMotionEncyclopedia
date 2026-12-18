/* 遮蔽の裏で入れ替える出現(Three.js)
   バス幅3.2m・主役幅2.1mの重なりから遮蔽率を求め、完全遮蔽の瞬間に入れ替える芯。
   デモの車・ボート・バスは demo.ts が組む。 */

export const LOOP = 10;
export const BUS_WIDTH = 3.2;
export const SUBJECT_WIDTH = 2.1;

export type SwapState = { busX: number; cover: number; isBoat: boolean };

/** 位相 ph(0..1)。on は遮蔽率100%の ph=0.5 で、off は見えている ph=0.22 で替わる */
export function swapState(ph: number, on: boolean): SwapState {
  const tri = ph < 0.5 ? ph * 2 : 2 - ph * 2;
  const s = Math.min(1, Math.max(0, (tri - 0.08) / 0.84));
  const busX = -6.4 + (s * s * (3 - 2 * s)) * 12.8;
  const cover = Math.min(1, Math.max(0, (BUS_WIDTH / 2 + SUBJECT_WIDTH / 2 - Math.abs(busX)) / SUBJECT_WIDTH));
  const swapAt = on ? 0.5 : 0.22;
  return { busX, cover, isBoat: tri > swapAt };
}
