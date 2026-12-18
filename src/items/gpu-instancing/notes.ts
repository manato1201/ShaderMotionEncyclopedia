/* GPUインスタンシング — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/gpu-instancing.glsl|.hlsl・houdini/gpu-instancing/snippet.* をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "松の木が 400 本、大きさも色も少しずつ違って並び、風の揺れが木ごとに位相をずらして森全体を渡っていく。比較を切ると配置が消え、全ての木が原点に重なって 1 本に見える。",
  caution:
    "インスタンシングは「同じ形の大量配置」専用で、形が違う物はまとめられない。配置をシェーダーのハッシュで決めると CPU 側で当たり判定などに使いにくいので、実制作では配置データをバッファで渡すことが多い。",
  tips: [
    "配置・大きさ・色・揺れの位相は、インスタンス番号のハッシュから全部作れる",
    "幹と樹冠のように素材が違う部分は、部分ごとに 1 回ずつの描画に分ける",
    "揺れは高さの 2 乗で効かせると、根元は止まって梢だけが揺れる",
    "格子にハッシュのずれを足すと、規則正しさが消えて自然な森になる",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "幹と樹冠の InstancedMesh に GLSL タブのシェーダーを当て、gl_InstanceID から配置を決める。CPU 側の行列は全て単位行列のまま。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "デモが実際に使うソース。uMode で幹と樹冠を切り替え、配置・大きさ・揺れを番号のハッシュで決める。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "GLSL 版と同じ計算を SV_InstanceID を使う形で書いたもの。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Geometry の中に Line を置き、Points を 400 にする",
        "Attribute Wrangle をつなぎ、Run Over を Points にして、このコードを貼る",
        "「スペアパラメータを作る」ボタンで time・loop・wind・effect_on を出し、time にキーを打つ",
        "Copy to Points で松の木のジオメトリを置くと、pscale で大きさが変わる森になる",
      ],
      notes:
        "点列の各点を木の配置に置き、大きさを pscale、色を Cd に書く。effect_on を 0 にすると全て原点に重なる。",
      verified: true,
    },
  },
};
export default notes;
