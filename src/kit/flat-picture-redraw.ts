/* 平らな絵の描き直しで複数項目が共有する写真。
   kit/scenery・layers の描き込んだ絵を、項目ごとに合う切り取りで使い回す。
   元絵は一度だけ描いて持ち回る(描画は重い。GL 資源ではないので破棄は要らない)。 */
import * as THREE from "three";
import { paintLighthouse, paintSkyBackdrop } from "./layers";
import { canvas, paintDusk, paintNightCity, paintValley, pictureTexture } from "./scenery";

export type PhotoKind =
  | "valley"      // 昼の高原(雪山・湖・家・花畑)
  | "valley-snow" // 同じ絵の雪山寄り
  | "valley-meadow" // 同じ絵の花畑寄り
  | "valley-forest" // 同じ絵の松林と家寄り
  | "valley-flowers" // 同じ絵の手前の花寄り
  | "dusk"        // 夕焼けと湖
  | "dusk-rocks"  // 夕焼けと岩場
  | "night"       // 夜の街(窓・看板・橋・川)
  | "sea"         // 夕方の海と灯台
  | "sky";        // 青空と積雲

type Crop = { make: () => HTMLCanvasElement; cx: number; cy: number; zoom: number };

const CROPS: Record<PhotoKind, Crop> = {
  valley: { make: () => paintValley(1280, 800), cx: 0.5, cy: 0.5, zoom: 1 },
  "valley-snow": { make: () => paintValley(1280, 800), cx: 0.42, cy: 0.34, zoom: 1.7 },
  "valley-meadow": { make: () => paintValley(1280, 800), cx: 0.42, cy: 0.72, zoom: 1.55 },
  "valley-forest": { make: () => paintValley(1280, 800), cx: 0.8, cy: 0.66, zoom: 1.9 },
  "valley-flowers": { make: () => paintValley(1280, 800), cx: 0.24, cy: 0.84, zoom: 1.8 },
  dusk: { make: () => paintDusk(1280, 800), cx: 0.55, cy: 0.5, zoom: 1 },
  "dusk-rocks": { make: () => paintDusk(1280, 800, { ground: "rocks", sun: [0.62, 0.46] }), cx: 0.55, cy: 0.55, zoom: 1.15 },
  night: { make: () => paintNightCity(1600, 900), cx: 0.5, cy: 0.46, zoom: 1 },
  sea: { make: () => paintLighthouse(), cx: 0.62, cy: 0.5, zoom: 1.25 },
  sky: { make: () => paintSkyBackdrop(1280, 560), cx: 0.5, cy: 0.5, zoom: 1 },
};

const sources = new Map<string, HTMLCanvasElement>();

function sourceOf(kind: PhotoKind): HTMLCanvasElement {
  const crop = CROPS[kind];
  // 同じ元絵を使う切り取り同士では描き直さない
  const key = kind.startsWith("valley") ? "valley" : kind;
  let src = sources.get(key);
  if (!src) {
    src = crop.make();
    sources.set(key, src);
  }
  return src;
}

/** 写真を w×h の canvas へ、切り取り位置を保って全面に描く */
export function paintPhoto(kind: PhotoKind, w: number, h: number): HTMLCanvasElement {
  const src = sourceOf(kind);
  const { cx, cy, zoom } = CROPS[kind];
  const [cv, c] = canvas(w, h);
  const scale = Math.max(w / src.width, h / src.height) * zoom;
  const sw = w / scale;
  const sh = h / scale;
  const sx = Math.min(Math.max(cx * src.width - sw / 2, 0), src.width - sw);
  const sy = Math.min(Math.max(cy * src.height - sh / 2, 0), src.height - sh);
  c.drawImage(src, sx, sy, sw, sh, 0, 0, w, h);
  return cv;
}

/** 写真のテクスチャ。srgb=false はシェーダーで見た目の値のまま扱うとき */
export function photoTexture(kind: PhotoKind, w: number, h: number, srgb = true): THREE.CanvasTexture {
  return pictureTexture(paintPhoto(kind, w, h), srgb);
}

/**
 * ポスト系デモの内側の舞台: 写真の板を描画先へ描くための最小構成。
 * 板は画角より少し大きく置き、pan でゆっくり寄る・流れる動きを付けられる。
 */
export function pictureStage(kind: PhotoKind | HTMLCanvasElement, w = 1024, h = 640) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#10141a");
  const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 50);
  camera.position.set(0, 0, 5.2);
  camera.lookAt(0, 0, 0);
  const tex = typeof kind === "string" ? photoTexture(kind, w, h) : pictureTexture(kind);
  // 画角(距離5.2・fov40)で見える範囲は約 6.05×3.78。少し大きくして端を見せない
  const plate = new THREE.Mesh(
    new THREE.PlaneGeometry(6.6, 4.125),
    new THREE.MeshBasicMaterial({ map: tex }),
  );
  scene.add(plate);
  return {
    scene,
    camera,
    plate,
    tex,
    /** a は位相(0..2π)。寄って戻る+横へ少し流れる。頭と尻で一致する */
    pan(a: number, amount = 1) {
      const zoom = 1 + 0.045 * amount * (0.5 - 0.5 * Math.cos(a));
      plate.scale.setScalar(zoom);
      plate.position.x = Math.sin(a) * 0.14 * amount;
      plate.position.y = Math.cos(a) * 0.05 * amount;
    },
    dispose() {
      plate.geometry.dispose();
      (plate.material as THREE.Material).dispose();
      tex.dispose();
    },
  };
}
