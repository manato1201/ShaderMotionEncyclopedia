// 接地の影で高さを読む(Three.js)
// 物の真下の床に、柔らかい丸い影(放射状のグラデーションを貼った板)を置く。
// 物が床から離れるほど影を大きく・薄くする。影と物の間のすき間が、そのまま「浮いている高さ」として読める。
import * as THREE from "three";

export type ContactShadow = {
  /** 床に接しているときの影の半径 */
  radius: number;
  /** 床に接しているときの濃さ(0..1) */
  opacity: number;
  /** この高さで影の変化が最大になる */
  maxHeight: number;
  /** 最大の高さで半径が何倍ぶん広がるか(1.6 なら 2.6 倍) */
  spread: number;
  /** 最大の高さで濃さがどれだけ減るか(0.8 なら 2 割の濃さ) */
  fade: number;
};

/** 高さ h(物の下端と床の距離)のときの影の倍率と濃さ */
export function contactShadowAt(c: ContactShadow, h: number): { scale: number; opacity: number } {
  const k = Math.min(1, Math.max(0, h / c.maxHeight));
  return { scale: 1 + c.spread * k, opacity: c.opacity * (1 - c.fade * k) };
}

/** 中心が濃く、縁へ向かって 0 になる丸い影のテクスチャ */
export function createShadowTexture(size = 128): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  if (!g) throw new Error("2D canvas が使えない");
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, "rgba(0,0,0,1)");
  grad.addColorStop(0.35, "rgba(0,0,0,0.7)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}

/** 床に寝かせた影の板(半径 1。scale で大きさを決める) */
export function createContactShadow(texture: THREE.Texture): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(2, 2);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = -1; // 床のすぐ後、物より先に描く
  return mesh;
}

/** 物の真下に影を置き、高さから大きさと濃さを決める。floorY は床の高さ */
export function updateContactShadow(
  shadow: THREE.Mesh,
  c: ContactShadow,
  x: number,
  z: number,
  height: number,
  floorY = 0,
): void {
  const s = contactShadowAt(c, height);
  shadow.position.set(x, floorY + 0.003, z);
  shadow.scale.setScalar(c.radius * s.scale);
  (shadow.material as THREE.MeshBasicMaterial).opacity = s.opacity;
}
