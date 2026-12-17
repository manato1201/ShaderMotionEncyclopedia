/* この図鑑自体の更新履歴(静的データ)。新しいものを先頭に足していく。 */
export type UpdateEntry = {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  description: string;
};

export const UPDATES: UpdateEntry[] = [
  {
    id: "2026-12-18-expansion-687",
    date: "2026-12-18",
    title: "項目を 687 件追加して 1000 件にした(シェーダー 593・モーション 407)",
    description:
      "光学・サンプリング・色彩科学・SDF・ジオメトリ処理・ボリューム・補間・UI モーション・拘束の 9 分類を足し、既存の分類にも項目を増やして、687 件を追加した。必須 4 種(three・glsl・hlsl・houdini)は全件を検証スクリプトで確かめた。HLSL の 2002 回のコンパイル(verify:hlsl・警告もエラー扱い)と、Houdini 22 での cook(verify:houdini、1000 件)がすべて通る。Houdini 用の VEX は、存在しない smoothstep ではなく smooth を使うよう直した。",
  },
  {
    id: "2026-12-14-expansion-269",
    date: "2026-12-14",
    title: "項目を 269 件追加して 313 件にした(シェーダー 160・モーション 153)",
    description:
      "14 の分類に 15 件ずつを中心に、269 件を足した。必須 4 種(three・glsl・hlsl・houdini)は全件を検証スクリプトで確かめた。描画・決定性・舞台裏の独立(verify:render)、HLSL の 628 回のコンパイル(verify:hlsl・警告もエラー扱い)、Houdini 22 での cook(verify:houdini)がすべて通る。あわせて、点滅や閃光の項目の暗い瞬間を許すなど、検証の側も調整した。",
  },
  {
    id: "2026-12-02-no-inner-scroll",
    date: "2026-12-02",
    title: "サイドの一覧・詳細・コード欄で、中のスクロールに隠れて見切れる所をなくした",
    description: "枠の中でスクロールさせるのをやめ、ページ全体のスクロールだけで最後まで読めるようにした。",
  },
  {
    id: "2026-12-01-expansion-40",
    date: "2026-12-01",
    title: "項目を 40 件追加して 44 件にし、作り方とデモを詳細を開いたときに読み込む形にした",
    description:
      "項目を 40 件足して 44 件にした。作り方のコードとデモは、詳細を開いたときにだけ読み込むようにして、一覧の読み込みを軽くした。",
  },
  {
    id: "2026-11-27-license-related-sites",
    date: "2026-11-27",
    title: "ライセンスと権利者の表示を足し、関連サイトの自分自身に公開 URL を入れた",
    description: "PolyForm Noncommercial 1.0.0 のライセンスと権利者の表示(LICENSE・NOTICE・README)を足した。",
  },
  {
    id: "2026-11-26-initial",
    date: "2026-11-26",
    title: "シェーダー・3Dモーション図鑑の骨組みと見本 4 件を公開準備した",
    description:
      "シェーダーと 3D モーションを、同じ見せ方(3D デモ・作り方のコード・比較)で並べて見られる図鑑の骨組みを作り、見本 4 件を入れた。",
  },
];
