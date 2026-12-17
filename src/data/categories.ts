/* 分類(設計書 §4 の第 1 案)。並び順がサイドバーの順。 */
import type { Category, CategoryId } from "./types";

export const CATEGORIES: Category[] = [
  { id: "lighting", kind: "shader", name: "光の当たり方", examples: "拡散・鏡面・トゥーン・リム" },
  { id: "surface", kind: "shader", name: "表面と質感", examples: "フレネル・マットキャップ・トライプラナー・法線/視差" },
  { id: "deform", kind: "shader", name: "頂点の変形", examples: "波・ねじれ・風" },
  { id: "reveal", kind: "shader", name: "出現と消失", examples: "ディゾルブ・ワイプ・ホログラム" },
  { id: "procedural", kind: "shader", name: "手続き的な模様", examples: "ノイズ・ボロノイ・fBm・ドメインワープ" },
  { id: "screen", kind: "shader", name: "画面効果", examples: "ブルーム・輪郭線・ピクセル化・色収差" },
  { id: "flow", kind: "shader", name: "流れと粒子", examples: "フローマップ・パーティクル" },
  { id: "depth", kind: "motion", name: "奥行きの手がかり", examples: "視差・大気遠近・重なり" },
  { id: "camera", kind: "motion", name: "カメラワーク", examples: "ドリー・パン・クレーン・ドリーズーム" },
  { id: "body", kind: "motion", name: "物体の動き", examples: "ばね・重さ・追従" },
  { id: "array", kind: "motion", name: "並び・群", examples: "時間差・波・群れ" },
  { id: "transition", kind: "motion", name: "空間の遷移", examples: "場面のつなぎ・入れ替え" },
  { id: "lightmove", kind: "motion", name: "光の動き", examples: "光の走査・影の移動" },
  { id: "physics", kind: "motion", name: "物理・破壊", examples: "落下・衝突・崩れ" },
  { id: "optics", kind: "shader", name: "光学現象", examples: "屈折・分散・干渉・偏光" },
  { id: "sampling", kind: "shader", name: "標本化と再構成", examples: "アンチエイリアス・標本分布・再構成" },
  { id: "colorscience", kind: "shader", name: "色の科学", examples: "色空間・トーンマッピング・知覚" },
  { id: "sdf", kind: "shader", name: "距離場とレイマーチング", examples: "SDF・CSG・球面追跡" },
  { id: "geometryproc", kind: "shader", name: "幾何処理", examples: "メッシュ・分割・簡略化・法線" },
  { id: "volumetrics", kind: "shader", name: "体積と散乱", examples: "体積描画・散乱・吸収" },
  { id: "interpolation", kind: "motion", name: "補間と時間の原理", examples: "補間曲線・時間操作・フレーム" },
  { id: "uimotion", kind: "motion", name: "UIモーションの原理", examples: "操作の手応え・状態遷移の原理" },
  { id: "constraints", kind: "motion", name: "拘束とリグ", examples: "IK・拘束・関節の原理" },
];

export const CATEGORY_BY_ID = new Map<CategoryId, Category>(CATEGORIES.map((c) => [c.id, c]));
