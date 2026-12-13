// きめの勾配(Three.js)
// 1.0m 升目の市松を敷いた板を、目の高さ(1.7)から奥へ見る。升目の大きさは面の上では一定でも、
// 画面の上では遠いほど細かく詰まって見える。その詰まり具合が奥行きの手がかりになる。
// 比較の off は高さ 9 から真下を見て、升目が一様に並ぶ様子と見比べる。
import * as THREE from "three";

/** 板の升目の数(横 × 奥行き)。1 升目 = 1.0m なので板は 24m × 40m */
export const CHECKER_COLS = 24;
export const CHECKER_ROWS = 40;
/** 目の高さ(on)と、真上から見る高さ(off) */
export const EYE_HEIGHT = 1.7;
export const TOP_HEIGHT = 9;
/** カメラの Z の往復(手前へ進んで戻る)と画角(縦・度) */
export const CAMERA_Z_FROM = 7;
export const CAMERA_Z_TO = 3;
export const FOV = 55;

/** 1 升目 = 1.0m の市松テクスチャを canvas に描く */
export function makeCheckerTexture(
  cols: number = CHECKER_COLS,
  rows: number = CHECKER_ROWS,
): THREE.CanvasTexture {
  const cellPx = 32;
  const canvas = document.createElement("canvas");
  canvas.width = cols * cellPx;
  canvas.height = rows * cellPx;
  const g = canvas.getContext("2d");
  if (!g) throw new Error("2D canvas が使えない");
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      g.fillStyle = (col + row) % 2 === 0 ? "#e4dfd6" : "#2a2d33";
      g.fillRect(col * cellPx, row * cellPx, cellPx, cellPx);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  // 遠くの細かく詰まった升目がちらつかないよう、ミップマップと異方性フィルタリングを使う
  tex.anisotropy = 8;
  return tex;
}

/** 市松の板(原点が中心、床に寝かせた状態で返す)。置く場所は呼び出し側で決める */
export function checkerBoard(tex: THREE.Texture): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(CHECKER_COLS, CHECKER_ROWS);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.9,
    metalness: 0,
  });
  const board = new THREE.Mesh(geo, mat);
  board.receiveShadow = true;
  return board;
}

/** 6 秒のループ: 3 秒かけて Z 7 → 3 へ進み、3 秒かけて戻る(smoothstep) */
export function textureGradientProgress(t: number): number {
  const x = ((t % 6) + 6) % 6;
  const v = x < 3 ? x / 3 : (6 - x) / 3;
  return v * v * (3 - 2 * v);
}

/** 進み具合 u(0..1)でカメラを置き、見る点を返す。
    on: 高さ 1.7 で奥(-Z)を見る。off: 高さ 9 から真下を見る(升目が一様に並ぶ) */
export function applyTextureGradient(
  camera: THREE.PerspectiveCamera,
  u: number,
  on: boolean,
): THREE.Vector3 {
  const z = THREE.MathUtils.lerp(CAMERA_Z_FROM, CAMERA_Z_TO, u);
  camera.fov = FOV;
  let target: THREE.Vector3;
  if (on) {
    camera.position.set(0, EYE_HEIGHT, z);
    target = new THREE.Vector3(0, 1.2, z - 12);
  } else {
    camera.position.set(0, TOP_HEIGHT, z);
    // 真下は向きが決まらないので、見る点をわずかに奥へずらす(奥が画面の上になる)
    target = new THREE.Vector3(0, 0, z - 0.01);
  }
  camera.lookAt(target);
  camera.updateProjectionMatrix();
  return target;
}
