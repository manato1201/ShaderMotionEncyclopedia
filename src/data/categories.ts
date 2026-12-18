/* 分類: 松浦さんのイメージ一覧(シェーダー7+モーション7)。並び順がサイドバーの順。 */
import type { Category, CategoryId } from "./types";

export const CATEGORIES: Category[] = [
  { id: "shader-weather", kind: "shader", name: "天候・自然現象", examples: "雨・水面・雪・霧・虹" },
  { id: "shader-light", kind: "shader", name: "光・反射・屈折", examples: "フレネル・トゥーン・PBR・SSS" },
  { id: "shader-sf", kind: "shader", name: "SF・魔法・特殊表現", examples: "ホログラム・ディゾルブ・シールド・ポータル" },
  { id: "shader-vfx", kind: "shader", name: "炎・煙・爆発・VFX", examples: "炎・煙・爆発・溶岩・スライム" },
  { id: "shader-surface", kind: "shader", name: "表面・質感・物質", examples: "ガラス・金属・錆・毛皮・木材" },
  { id: "shader-post", kind: "shader", name: "画像加工・ポストプロセス", examples: "ブルーム・ブラー・アウトライン・色収差" },
  { id: "shader-procedural", kind: "shader", name: "プロシージャル・数学的表現", examples: "ノイズ・ボロノイ・SDF・レイマーチング" },
  { id: "motion-basic", kind: "motion", name: "基本的な動き・アニメーション原則", examples: "イージング・スカッシュ&ストレッチ・スタッガー" },
  { id: "motion-character", kind: "motion", name: "キャラクター・人体モーション", examples: "歩行・ジャンプ・回避・攻撃" },
  { id: "motion-blend", kind: "motion", name: "変形・ブレンド技法", examples: "IK・ブレンド・ラグドール・モーフ" },
  { id: "motion-camera", kind: "motion", name: "カメラモーション", examples: "パン・ドリー・オービット・シェイク" },
  { id: "motion-ui", kind: "motion", name: "モーショングラフィックス・UI", examples: "フェード・ポップ・ワイプ・タイプライター" },
  { id: "motion-physics", kind: "motion", name: "エフェクト・物理的モーション", examples: "パーティクル・トレイル・破砕・流体" },
  { id: "motion-special", kind: "motion", name: "特殊な動き・演出", examples: "スローモーション・ヒットストップ・バレットタイム" },
];

export const CATEGORY_BY_ID = new Map<CategoryId, Category>(CATEGORIES.map((c) => [c.id, c]));
