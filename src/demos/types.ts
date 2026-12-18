/* デモの約束。1 デモ = { id, still, setup(S) }。setup が舞台を組み、update(t, on) を返す。
   update は「時間 t と比較の状態 on だけ」で絵を決める(乱数は固定シード)。カメラは位置・画角と S.target を決めるだけ。
   向き(lookAt)・ラボの補正・描画はビューアが行う。ループ秒数は項目のデータ(Item.loop)が持つ。 */
import type * as THREE from "three";
import type { ModelId } from "../kit/models";
import type { LabState } from "../viewer/lab-spec";
import type { Hud } from "../kit/hud";
import type { Materials } from "../kit/materials";
import type { Props } from "../kit/props";
import type { Studio, StudioOptions } from "../kit/studio";

/** ラボに出す uniform(シェーダー項目) */
export type LabUniform = {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  unit?: string;
  digits?: number;
  apply(v: number): void;
};

export type Stage = {
  scene: THREE.Scene;
  /** 撮影カメラ */
  camera: THREE.PerspectiveCamera;
  /** 撮影カメラが見る点(ラボの回り込み・ボケの焦点の基準) */
  target: THREE.Vector3;
  renderer: THREE.WebGLRenderer;
  /** 舞台を組む(1 回だけ呼ぶ) */
  studio(o?: StudioOptions): Studio;
  mat: Materials;
  props: Props;
  /** シーンの外で作った破棄が要る物(テクスチャ・描画先など)を登録する */
  track<T extends { dispose(): void }>(x: T): T;
};

export type DemoInstance = {
  update(t: number, on: boolean): void;
  hud?(t: number, on: boolean): Hud;
  uniforms?: LabUniform[];
  /** この項目だけのラボの初期値(例: 細かい点の絵で色収差のにじみを避ける { ca: 0 })。リセットもこの値へ戻る */
  lab?: Partial<LabState>;
  /** 主役の物(DCC の選択のように輪郭線で縁取る)。見た目だけで、絵の中身・動きは変えない */
  select?: THREE.Object3D[];
  /** 舞台裏ビューの初期位置(なければ自動) */
  backstage?: { position: THREE.Vector3; target: THREE.Vector3 };
  dispose?(): void;
};

export type Demo = {
  id: string;
  /** 代表コマ(動きを減らす設定・サムネイル・検証で使う時刻) */
  still: number;
  /** setup の前に読み込むモデル(src/kit/models.ts) */
  models?: readonly ModelId[];
  setup(S: Stage): DemoInstance;
};
