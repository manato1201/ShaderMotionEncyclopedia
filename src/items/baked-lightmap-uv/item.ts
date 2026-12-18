/* ライトマップ焼き込み — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "baked-lightmap-uv",
  cat: "shader-light",
  kind: "shader",
  order: 70,
  title: "ライトマップ焼き込み",
  aka: ["Baked Lightmaps"],
  summary: "静止した室内の光の跳ね返りは事前に計算して壁・床のテクスチャへ焼き込める。窓光の溜まりや隅の暗がりが実行時のライトなしで残り、安く安定した画になる。動く物には焼き込めないのが制約。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["explanatory", "bold"],
  compare: { off: "焼き込みなし(平坦)", on: "光の溜まりと隅の暗がりを焼き込み" },
  values: ["loop 8s", "ライトマップ 512×512", "跳ね返り用の追加ライト 0 灯"],
};
export default meta;
