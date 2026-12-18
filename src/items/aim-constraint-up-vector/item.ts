/* 目標を向き続けるエイム拘束 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "aim-constraint-up-vector",
  cat: "motion-blend",
  kind: "motion",
  order: 20,
  title: "目標を向き続けるエイム拘束",
  aka: ["Aim Constraint"],
  summary: "砲塔や目が目標を向き続け、上方向の指定で裏返りを防ぐ。デモでは周回するドローンを砲塔がヨーとピッチだけで追い、背びれが常に真上を保つ。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["soft", "explanatory"],
  compare: { off: "正面で固定・目標を見失う", on: "目標へ自動で向き続ける" },
  values: ["loop 8s", "ヨー・ピッチのみ · ロール 0°", "ドローン 1 周 / loop"],
};
export default meta;
