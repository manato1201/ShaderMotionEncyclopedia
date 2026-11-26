/* HUD(画面に重ねる札と数値)。描くのはビューアの DOM。デモは中身だけを返す。 */

export type Hud = {
  /** 左上の札(何を見せているか) */
  tag?: string;
  /** 左下の数値(等幅で並べる) */
  lines?: string[];
};

export const fmt = {
  num: (x: number, digits = 2): string => (Number.isFinite(x) ? x.toFixed(digits) : "—"),
  deg: (d: number, digits = 0): string => `${Number.isFinite(d) ? d.toFixed(digits) : "—"}°`,
  sec: (s: number): string => `${Number.isFinite(s) ? s.toFixed(2) : "—"}s`,
  pct: (x: number): string => `${Number.isFinite(x) ? Math.round(x * 100) : "—"}%`,
};
