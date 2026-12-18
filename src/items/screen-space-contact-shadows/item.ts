/* 接触影(足元の細かい影) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "screen-space-contact-shadows",
  cat: "shader-light",
  kind: "shader",
  order: 540,
  title: "接触影(足元の細かい影)",
  aka: ["Screen Space Contact Shadows"],
  summary: "シャドウマップでは潰れてしまう足元や接地部の細かい影を補うと、物が地面に置かれて見える。接点に近いほど濃く、離れるほど薄くなる。",
  loop: 6,
  uses: ["game", "product"],
  impressions: ["explanatory", "dreamy"],
  compare: { off: "足元が浮いて見える", on: "接点に細かい影が付く" },
  values: ["loop 6s", "range 0.35m", "contacts 6"],
};
export default meta;
