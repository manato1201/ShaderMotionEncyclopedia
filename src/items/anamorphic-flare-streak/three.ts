/* アナモルフィックフレアの横筋(Three.js)
   夜の街の光源(街灯・ヘッドライト)から、水平方向にだけ長く伸びる青い筋を作る。
   筋は横長のグラデーション板で、縦にはほとんど広がらない。 */
import * as THREE from "three";

export const ANAMORPHIC_LOOP = 4;
/** 筋の最大の長さ(光源の直径の何倍か) */
export const STREAK_RATIO = 26;

/** 横一文字の筋のテクスチャ。中心が最も明るく、両端へ細く消える */
export function streakTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 64;
  const g = c.getContext("2d");
  if (!g) throw new Error("2D canvas が使えない");
  const grad = g.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, "rgba(90,160,255,0)");
  grad.addColorStop(0.32, "rgba(90,160,255,0.55)");
  grad.addColorStop(0.5, "rgba(220,240,255,1)");
  grad.addColorStop(0.68, "rgba(90,160,255,0.55)");
  grad.addColorStop(1, "rgba(90,160,255,0)");
  g.fillStyle = grad;
  // 縦方向は中心の数ピクセルだけ明るい細い帯にする
  for (let y = 0; y < 64; y++) {
    const d = Math.abs(y - 31.5) / 32;
    g.globalAlpha = Math.exp(-d * d * 26);
    g.fillRect(0, y, 512, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** 丸い光のにじみ(フレアなしの光源・筋の中心の芯) */
export function glowTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  if (!g) throw new Error("2D canvas が使えない");
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255,244,220,1)");
  grad.addColorStop(0.25, "rgba(255,220,170,0.55)");
  grad.addColorStop(1, "rgba(255,210,150,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function additiveSprite(tex: THREE.Texture, opacity: number): THREE.SpriteMaterial {
  return new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
}
