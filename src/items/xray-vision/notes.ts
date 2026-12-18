/* X線透視 — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/xray-vision.glsl|.hlsl・houdini/xray-vision/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "輪郭だけが青く光る半透明の体の中に、白い肋骨と背骨が浮かぶ。明るい走査帯が体を上下し、帯が通った所の骨が一瞬強く光るので、静止画ではなくスキャンしている感じが出る。",
  caution:
    "骨と皮膚の描画順を間違えると骨が隠れる。半透明の体は深度書き込みを切り、骨を先に描く。走査帯は骨側と皮膚側で同じ高さ関数を共有しないとずれる。",
  tips: [
    "皮膚はフレネルで縁だけ濃くすると、体の形を保ったまま中が見える",
    "走査帯の高さは sin の整数周期にするとループが継ぎ目なく回る",
    "骨は発光色を帯の近さで強めると、スキャンの進行が読める",
    "背景を暗くし青緑に寄せると医療機器の画面らしくなる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "GLSL タブのソースをそのまま ShaderMaterial に渡し、uTime・uOn(比較)・uAmount をデモから駆動する。光と霧の uniform は舞台と共有する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "デモが実際に使うソース。`//== vertex ==` と `//== fragment ==` の見出しで 2 段に分けて渡す。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 8 × 4.5、Rows 45・Columns 80 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・amount・on を出し、time にキーを打つ",
        "Cd が色、effect が効果の強さ。on を 0 にすると比較の off の状態になる",
      ],
      notes: "グリッドの各点に Cd(色)と effect(効果の強さ)を書き、必要な項目では @P も動かす。時間の係数は整数周期なので loop 秒で頭と尻が一致する。",
      verified: true,
    },
  },
};
export default notes;
