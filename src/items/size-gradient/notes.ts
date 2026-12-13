/* 大きさの勾配(遠いほど小さく見える) — 詳細を開いたときだけ読み込む文章と作り方の説明。
   作り方のコードは書かない(three.ts・shaders/size-gradient.glsl|.hlsl・houdini/size-gradient/snippet.vex をそのまま載せる) */
import type { ItemNotes } from "../../data/types";

const notes: ItemNotes = {
  lookFor:
    "on では実寸 1.0 の同じ箱が 6 個、間隔 1.9 で奥へ並び、遠い箱ほど画面では小さく見える(奥/手前の見かけ比は約 0.36)。off に切り替えると、実寸を距離に比例させて大きくするので、画面上の大きさが全部そろい、奥行きの読み取りが急に難しくなる。3 個目の箱だけは基準なので、どちらの状態でも実寸 1.0 のまま変わらない。",
  caution:
    "画面上で同じ大きさにそろえるには、遠い物ほど実寸を大きくする必要がある。基準を手前の物に取ると奥の物が際限なく巨大化して隣と重なるので、このデモでは 3 個目を基準にして、手前は小さく・奥は大きくなるよう振り分けている。また、大きさがそろうと距離の手がかりは消えるが、床の格子や重なりが残っていると奥行きはまだ読める。手がかりを 1 つだけ切り分けて見せたいときは、ほかの手がかりを弱めること。",
  tips: [
    "見かけの大きさはおよそ「実寸 ÷ 距離」。画面上でそろえるなら実寸を距離に比例させる(実寸 = 基準の実寸 × 距離 ÷ 基準距離)",
    "同じ形・同じ色の物を等間隔に並べると、大きさの勾配だけが目立つ。形や色がばらばらだと、実寸の違いなのか距離の違いなのか分からなくなる",
    "基準は列の真ん中あたりに取る。手前を基準にすると奥が巨大化し、奥を基準にすると手前が極端に小さくなる",
    "カメラをわずかに揺らすと視差でも奥行きが読める。大きさの勾配だけを見せたい場面では、揺れは小さく抑える",
  ],
  methods: {
    three: {
      lang: "ts",
      notes:
        "デモは applySizeGradient(boxes, camera.position, opts, on) を呼ぶだけ。芯は sizeWithStrength で、強さ 0(on)では実寸が基準のまま、強さ 1(off)では実寸 = 1.0 × 距離 ÷ 基準距離になり、見かけの大きさ(実寸 ÷ 距離)が全ての箱でそろう。カメラは 6 秒ループで横に ±0.35 揺れ、頭と尻で位置が一致する。",
      verified: true,
    },
    glsl: {
      lang: "glsl",
      notes:
        "頂点シェーダーで箱の中心までの距離から倍率 pow(距離 ÷ 基準距離, 強さ) を求め、頂点位置に掛ける短い例。強さは uTime で 0 → 1 → 0 と往復するので、自然な勾配と画面上でそろえた状態の間を行き来する。デモでは使っていない(箱の列のハーネスで描いて確かめた)。",
      verified: true,
    },
    hlsl: {
      lang: "hlsl",
      notes:
        "GLSL 版と同じ計算を HLSL で書いたもの。定数バッファでカメラ位置・基準距離・時間を受け取り、頂点シェーダーで同じ倍率を掛ける。",
      verified: true,
    },
    houdini: {
      lang: "vex",
      steps: [
        "Attribute Wrangle を作り、Run Over を Detail にして snippet.vex を貼る(入力は空でよい)",
        "スペアパラメータ count 6・spacing 1.9・base_size 1.0・reference_index 2・strength・camera_pos (2.2, 1.7, 4.2) を出す",
        "strength 0 で実寸が全部 1.0、strength 1 で見かけの大きさ(size ÷ 距離)がそろうことを、生成された点の size・apparent 属性で確かめる",
        "点を箱に置き換えるなら Copy to Points で @pscale(= size)を大きさに使う",
      ],
      notes:
        "snippet.vex は奥へ等間隔に 6 点を作り、各点に実寸 size と見かけの大きさ apparent(= size ÷ カメラまでの距離)を付ける。build.py は strength 0 と 1 の両方で cook し、実寸と見かけ比が期待どおりかを確かめる想定。",
      verified: true,
    },
  },
};
export default notes;
