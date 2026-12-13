/* 重なりで奥行きを伝える(手前の物が奥の物を隠す) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/occlusion-overlap.glsl|.hlsl・houdini/occlusion-overlap/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor: "on では手前の橙の箱が後ろの箱の大半を隠し、右側の細い帯と上端だけが段々にのぞく。カメラが横に揺れるたび、隠れる幅が変わって奥の箱が顔を出したり引っ込んだりする。off では同じ 5 つの箱が横に離れて並び、重なりがないので前後の順序が読み取りにくい。",
  caution: "隠しすぎると奥の物が存在しないように見える。横ずれや高さの差で、奥の物の一部が必ずのぞくようにする。色や明るさが隣同士で近いと、重なりの境目が消えて一つの塊に見えるので、明暗を交互にするなど境目を残す。",
  tips: [
    "視線の方向に寄せるのが要点。横間隔を箱の幅 0.9 より小さい 0.18 ずつのずれまで詰めると、手前が奥を隠す",
    "奥の物ほど少し高くする(1.2 → 2.4)と、上端が段になって隠れた物の存在が分かる",
    "カメラを横にわずかに揺らす(±0.55、sin で 6 秒周期)と、隠れた部分がのぞいて前後関係が動きでも確かめられる",
    "隣同士の明暗を変えると、重なりの輪郭がはっきり読める",
  ],
  methods: {
    three: {
      lang: "ts",
      notes: "配置の芯は occlusionLayout(on)。手前から奥へ 5 つの箱の横位置・奥行き・高さを返し、off は横間隔 1.2、on は横ずれ 0.18 ずつに切り替える。カメラの横揺れは swayX(t) が sin で返し、applySwayCamera が位置と画角 42° を決める。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes: "モーション用の短い例。箱の列の中心を uTime の進みで中心へ寄せて重ね、奥の箱ほど高く伸ばし、カメラを横に揺らす。デモでは使っていない。最小の舞台(箱の列)で描き、時間を進めると絵が変わることを確かめた。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes: "GLSL 版と同じ計算を HLSL で書いたもの。射影は D3D の深度 0..1 に合わせてある。dxc(vs_6_0 / ps_6_0)でコンパイルを確認した(警告もエラー扱い)。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Attribute Wrangle(Run Over: Detail)に snippet.vex を貼り、gather・spread_step・overlap_step・depth_step のスペアパラメータを作る",
        "gather 0 で横間隔 1.2 の「並べただけ」、gather 1 で横ずれ 0.18 ずつの重なった配置になる(奥行き間隔 0.8、高さ 1.2 → 2.4)",
        "Box(0.9 × 1 × 0.9)を Copy to Points の 1 番目の入力、ラングルを 2 番目の入力につなぐ。@scale の Y が箱ごとの高さになる",
      ],
      notes: "カメラの横揺れは配置ではなくカメラ側の動きなので、ここでは箱の配置だけを作る。hython(Houdini 22.0)で組んで cook し、build.py の確認を通した。",
      verified: true,
    },
  },
};
export default notes;
