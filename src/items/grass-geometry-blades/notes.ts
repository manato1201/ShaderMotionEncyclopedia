/* ジオメトリ草(葉の板) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/grass-geometry-blades.glsl|.hlsl・houdini/grass-geometry-blades/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "on では数千枚の葉が立ち、根元の暗い緑から先の明るい黄緑へ色が移り、突風の縞が草むらを渡る。off では地面に描いた草の絵だけが残り、近づくと平らなのが分かる。",
  caution:
    "葉の板は真横から見ると消える。向きをランダムに散らし、根元の色を地面に合わせると目立たない。曲げは高さの 2 乗に比例させると根元が固定されて見える。枚数は距離フェードやマスクと組み合わせて抑える。",
  tips: [
    "葉は先細りの板を 3 段に分け、曲げは高さの 2 乗で効かせる",
    "根元の色を地面に合わせると、板の継ぎ目が消える",
    "突風は位置の位相で進めると、縞が草むらを渡って見える",
    "向きはランダムに散らす。揃えると横から消える",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "葉は InstancedMesh で 6,000 枚。地面には真上から見た草の絵を描き、off との比較と根元の色合わせに使う。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。曲げは高さの 2 乗、突風は位置の位相、色は根元から先へのグラデーション+先の透過感。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "葉の色と曲げの考え方を定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。uv.y が高さの割合。 dxc(SM6.0、警告エラー扱い)でコンパイル確認済み。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Grid を置き、Orientation を XY Plane、Size を 9 × 7、Rows 70・Columns 90 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・effect_on・bend・height_scale を出す",
        "blade 属性を Copy to Points の scale に使うと、突風で曲がる配置の元になる",
      ],
      notes:
        "グリッドを草むらとみなし、突風の位相から曲げ量 blade と葉の色 Cd を書く。hython 22.0.506 で build.py を実行して確認済み。",
      verified: true,
    },
  },
};
export default notes;
