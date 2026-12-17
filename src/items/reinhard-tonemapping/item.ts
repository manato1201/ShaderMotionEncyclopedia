/* Reinhardトーンマッピング — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "reinhard-tonemapping",
  cat: "colorscience",
  kind: "shader",
  order: 2110,
  title: "Reinhardトーンマッピング",
  aka: ["Reinhard Tone Mapping"],
  summary: "中間調は比較的素直だが、強い圧縮では全体が眠くなりやすい。デモでは曲線に並ぶ粒として、輝度の写像曲線をなぞらえる。",
  loop: 4,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "上限で白く潰れる", on: "漸近して階調が残る" },
  values: ["loop 4s", "count 82 · freq 5", "cycles 3 / loop · amp 0.225", "#5f0f40 → #9a031e → #fb8b24"],
};
export default meta;
