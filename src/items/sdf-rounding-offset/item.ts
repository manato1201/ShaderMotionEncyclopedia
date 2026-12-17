/* 距離の引き算で丸める — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sdf-rounding-offset",
  cat: "sdf",
  kind: "shader",
  order: 2180,
  title: "距離の引き算で丸める",
  aka: ["SDF Rounding by Offset"],
  summary: "面は平行に外へ移り、角だけが丸みを帯びる。デモでは箱の部品が組み上がる様子として、角が丸くなりながら大きくなる考え方をなぞらえる。",
  loop: 8,
  uses: ["diagram", "ui"],
  impressions: ["explanatory", "calm"],
  compare: { off: "角の丸みを別に作る", on: "距離を引いて全体を膨らませる" },
  values: ["loop 8s", "count 42 · freq 15", "cycles 3 / loop · amp 0.18", "#5f0f40 → #9a031e → #fb8b24"],
};
export default meta;
