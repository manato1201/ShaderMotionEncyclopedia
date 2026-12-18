/* 隅や窪みが暗くなる環境遮蔽(AO) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sdf-ambient-occlusion",
  cat: "shader-light",
  kind: "shader",
  order: 550,
  title: "隅や窪みが暗くなる環境遮蔽(AO)",
  aka: ["SDF Ambient Occlusion"],
  summary: "隅や窪みでは周りの物に遮られて環境光が届きにくい。距離場で遮蔽を近似して暗くすると、接地部や隙間が締まって物の存在感が出る。",
  loop: 6,
  uses: ["game", "ui"],
  impressions: ["soft", "dreamy"],
  compare: { off: "隅まで一様に明るい", on: "窪みや接地部が暗く締まる" },
  values: ["loop 6s", "遮蔽物8個", "最暗部の明るさ表示"],
};
export default meta;
