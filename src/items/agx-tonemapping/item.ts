/* AgXトーンマッピング — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "agx-tonemapping",
  cat: "colorscience",
  kind: "shader",
  order: 2140,
  title: "AgXトーンマッピング",
  aka: ["AgX Tone Mapping"],
  summary: "強い青や赤のハイライトが不自然な色相へ転びにくく、淡く白へ抜ける。デモでは曲線に並ぶ粒として、鮮やかな色の明部への写像をなぞらえる。",
  loop: 8,
  uses: ["film", "game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "明部で色相が転ぶ", on: "淡くなりながら白へ抜ける" },
  values: ["loop 8s", "count 103 · freq 14", "cycles 2 / loop · amp 0.36", "#3d405b → #81b29a → #f2cc8f"],
};
export default meta;
